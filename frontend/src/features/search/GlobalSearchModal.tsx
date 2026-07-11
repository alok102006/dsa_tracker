import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Code, Trophy, Play, ArrowRight, X, Info } from 'lucide-react';
import { useTracker } from '../../context/TrackerContext';
import { searchPlatform } from '../../services/search';
import type { SearchResult } from '../../services/search';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { activeTrack, progress, achievements } = useTracker();
  const navigate = useNavigate();

  // Clear query on open/close
  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [open]);

  // Execute search as query changes
  useEffect(() => {
    const res = searchPlatform(query, activeTrack, progress, achievements);
    setResults(res);
    setSelectedIndex(0); // Reset index when results change
  }, [query, activeTrack, progress, achievements]);

  // Handle Keyboard Navigation (ArrowUp, ArrowDown, Enter)
  useEffect(() => {
    if (!open || results.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % results.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + results.length) % results.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const activeItem = results[selectedIndex];
        if (activeItem) {
          handleItemClick(activeItem);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, results, selectedIndex]);

  if (!open) return null;

  const handleItemClick = (item: SearchResult) => {
    onClose();
    if (item.route) {
      navigate(item.route);
    } else if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'topic':
        return <Info className="w-4 h-4 text-primary" />;
      case 'problem':
        return <Code className="w-4 h-4 text-success" />;
      case 'resource':
        return <Play className="w-4 h-4 text-primary" />;
      case 'note':
        return <FileText className="w-4 h-4 text-warning" />;
      case 'achievement':
        return <Trophy className="w-4 h-4 text-amber-500" />;
      default:
        return <ArrowRight className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
      {/* Backdrop overlay */}
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="bg-card w-full max-w-2xl rounded-2xl border border-border/80 shadow-2xl flex flex-col max-h-[500px] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Input Bar */}
        <div className="flex items-center gap-3 px-4 border-b border-border h-14 shrink-0">
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search problems, topics, resources, notes..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-0 outline-none text-foreground placeholder-muted-foreground text-sm focus:ring-0"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3">
          {query.trim() === '' ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground select-none">
              <Search className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm font-medium">Type to search...</p>
              <p className="text-xs opacity-75 mt-1">Search through problems, resources, personal notes, and achievements</p>
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground select-none">
              <Search className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm font-medium">No results found for "{query}"</p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors group select-none ${
                      isSelected
                        ? 'bg-secondary text-foreground'
                        : 'hover:bg-secondary/40 text-muted-foreground'
                    }`}
                  >
                    <div className={`p-2 rounded-lg border shrink-0 transition-colors ${
                      isSelected ? 'bg-background text-foreground border-primary/20' : 'bg-secondary border-border/80 text-muted-foreground'
                    }`}>
                      {getIcon(item.type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold truncate ${isSelected ? 'text-foreground' : 'text-foreground/90'}`}>{item.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
                      {item.context && (
                        <p className={`text-xs font-semibold mt-1 truncate border-l pl-2 py-0.5 rounded ${
                          isSelected ? 'border-primary/40 bg-primary/10 text-primary' : 'border-primary/20 bg-primary/5 text-primary/80'
                        }`}>
                          {item.context}
                        </p>
                      )}
                    </div>

                    <ArrowRight className={`w-4 h-4 text-primary shrink-0 transition-all ${
                      isSelected ? 'opacity-100 translate-x-1' : 'opacity-0'
                    }`} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="h-10 border-t border-border/80 bg-muted/20 px-4 flex items-center justify-between text-[11px] text-muted-foreground shrink-0 select-none">
          <div className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-secondary border border-border font-sans font-semibold">↑↓</kbd> to navigate • 
            <kbd className="px-1.5 py-0.5 rounded bg-secondary border border-border font-sans font-semibold">enter</kbd> to select • 
            <kbd className="px-1.5 py-0.5 rounded bg-secondary border border-border font-sans font-semibold">esc</kbd> to close
          </div>
          <div>⌘K Search palette</div>
        </div>
      </div>
    </div>
  );
};

