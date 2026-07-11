import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Search, Copy, Check, Calendar, ArrowRight, Pin, PinOff, Tag, Star } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';

export const Notes: React.FC = () => {
  const { activeTrack, progress } = useTracker();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Manage pinned state locally in localStorage
  const [pinnedDayIds, setPinnedDayIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('dsa_tracker_pinned_day_ids');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const navigate = useNavigate();

  // Sync pins to localStorage
  useEffect(() => {
    localStorage.setItem('dsa_tracker_pinned_day_ids', JSON.stringify(pinnedDayIds));
  }, [pinnedDayIds]);

  const togglePin = (dayId: string) => {
    setPinnedDayIds(prev =>
      prev.includes(dayId) ? prev.filter(id => id !== dayId) : [...prev, dayId]
    );
  };

  // Compile all notes with topic metadata
  const notesList = Object.entries(progress.notes)
    .map(([dayId, note]) => {
      let dayTopic = 'Unknown Topic';
      let dayNumber = 0;
      let pattern = 'General';

      if (activeTrack) {
        for (const w of activeTrack.weeks) {
          const found = w.days.find(d => d.id === dayId);
          if (found) {
            dayTopic = found.topic;
            dayNumber = found.dayNumber;
            pattern = found.problems.length > 0 ? found.problems[0].pattern : 'General';
            break;
          }
        }
      }

      return {
        dayId,
        dayNumber,
        dayTopic,
        pattern,
        content: note.content,
        updatedAt: note.updatedAt,
        isPinned: pinnedDayIds.includes(dayId),
      };
    })
    .filter(n => n.content.trim().length > 0);

  // Get list of distinct topics for filtering chips
  const distinctTopics = ['All', ...Array.from(new Set(notesList.map(n => n.pattern))).sort()];

  // Filter notes by search query and topic selection
  const matchesSearchAndTopic = (n: typeof notesList[0]) => {
    const matchesSearch =
      n.dayTopic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTopic = selectedTopic === 'All' || n.pattern === selectedTopic;
    return matchesSearch && matchesTopic;
  };

  const filteredNotes = notesList.filter(matchesSearchAndTopic);

  const pinnedNotes = filteredNotes.filter(n => n.isPinned).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const unpinnedNotes = filteredNotes.filter(n => !n.isPinned).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const handleCopy = (dayId: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(dayId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Simple Markdown Renderer for code blocks, inline tags, bolding, and list items
  const renderNoteContent = (text: string) => {
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Fenced Codeblocks ```code```
    html = html.replace(/```([\s\S]+?)```/g, '<pre class="bg-secondary/80 p-3.5 rounded-xl border border-border/60 font-mono text-xs my-3 overflow-x-auto whitespace-pre">$1</pre>');

    // Inline single backtick tags `code`
    html = html.replace(/`([^`\n]+?)`/g, '<code class="bg-secondary px-1.5 py-0.5 rounded-md text-xs font-mono text-foreground border border-border/40">$1</code>');

    // Bold tags **text**
    html = html.replace(/\*\*([\s\S]+?)\*\*/g, '<strong class="font-bold text-foreground">$1</strong>');

    // Bullet lists
    html = html.replace(/^\s*-\s+([^\n]+)/gm, '<li class="ml-4 list-disc font-medium">$1</li>');

    return <div className="space-y-1 select-text text-xs md:text-sm text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Personal Notes</h1>
        <p className="text-muted-foreground text-sm mt-1">Review, copy, and search through your study notes compiled along your learning track.</p>
      </div>

      {notesList.length === 0 ? (
        <EmptyState
          title="No notes written yet"
          description="Write study notes on any day details workspace to compile them in this journal."
          icon={<FileText className="w-8 h-8" />}
          action={
            <Button variant="primary" onClick={() => navigate('/roadmaps')}>
              Browse Roadmaps
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          
          {/* Controls Bar: Search & Topic Chips */}
          <div className="space-y-4">
            
            {/* Search Input bar */}
            <div className="flex items-center gap-3 px-4 py-2 border border-border/80 rounded-2xl bg-card max-w-md shadow-premium">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search notes or topics..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-0 outline-none text-foreground placeholder-muted-foreground text-sm focus:ring-0"
              />
            </div>

            {/* Dynamic filter chips */}
            <div className="flex flex-wrap gap-2 items-center select-none pt-1">
              <Tag className="w-4 h-4 text-muted-foreground mr-1" />
              {distinctTopics.map(topic => (
                <button
                  key={topic}
                  onClick={() => setSelectedTopic(topic)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    selectedTopic === topic
                      ? 'bg-primary text-primary-foreground border-primary/50 shadow-sm'
                      : 'bg-card text-muted-foreground border-border/60 hover:text-foreground hover:bg-secondary'
                  }`}
                >
                  {topic === 'All' ? 'All Patterns' : topic}
                </button>
              ))}
            </div>

          </div>

          {filteredNotes.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">No notes matches search criteria.</p>
          ) : (
            <div className="space-y-8">
              
              {/* Pinned Section */}
              {pinnedNotes.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500/10" />
                    <span>Pinned ({pinnedNotes.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 gap-5">
                    {pinnedNotes.map(note => (
                      <NoteCard
                        key={note.dayId}
                        note={note}
                        copiedId={copiedId}
                        onCopy={handleCopy}
                        onPinToggle={togglePin}
                        renderContent={renderNoteContent}
                        formatDate={formatDate}
                        activeTrackId={activeTrack?.id}
                        navigate={navigate}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Unpinned section */}
              <div className="space-y-4">
                {pinnedNotes.length > 0 && (
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    <span>All Notes ({unpinnedNotes.length})</span>
                  </h3>
                )}
                {unpinnedNotes.length === 0 && pinnedNotes.length === 0 ? (
                  <p className="text-center text-xs text-muted-foreground py-6">All matched notes are pinned above.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-5">
                    {unpinnedNotes.map(note => (
                      <NoteCard
                        key={note.dayId}
                        note={note}
                        copiedId={copiedId}
                        onCopy={handleCopy}
                        onPinToggle={togglePin}
                        renderContent={renderNoteContent}
                        formatDate={formatDate}
                        activeTrackId={activeTrack?.id}
                        navigate={navigate}
                      />
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Sub-component NoteCard to avoid code duplication
interface NoteCardProps {
  note: any;
  copiedId: string | null;
  onCopy: (dayId: string, content: string) => void;
  onPinToggle: (dayId: string) => void;
  renderContent: (text: string) => React.ReactNode;
  formatDate: (date: string) => string;
  activeTrackId?: string;
  navigate: ReturnType<typeof useNavigate>;
}

const NoteCard: React.FC<NoteCardProps> = ({
  note,
  copiedId,
  onCopy,
  onPinToggle,
  renderContent,
  formatDate,
  activeTrackId,
  navigate,
}) => {
  return (
    <Card className="flex flex-col justify-between border-border/80">
      <div>
        
        {/* Card Header details */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3 mb-4 select-none">
          <div className="flex items-start gap-2.5">
            <button
              onClick={() => onPinToggle(note.dayId)}
              className={`p-1.5 rounded-lg border border-border/70 text-muted-foreground hover:text-foreground bg-secondary/30 transition-all`}
              title={note.isPinned ? "Unpin note" : "Pin note"}
            >
              {note.isPinned ? (
                <PinOff className="w-3.5 h-3.5 text-amber-500 fill-amber-500/10" />
              ) : (
                <Pin className="w-3.5 h-3.5 opacity-60" />
              )}
            </button>
            <div>
              <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Day {note.dayNumber}</p>
              <h3
                onClick={() => navigate(`/roadmaps/${activeTrackId}/day/${note.dayId}`)}
                className="text-base font-extrabold text-foreground hover:underline cursor-pointer leading-tight"
              >
                {note.dayTopic}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground font-semibold">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(note.updatedAt)}</span>
            </span>

            <button
              onClick={() => onCopy(note.dayId, note.content)}
              className="flex items-center gap-1.5 hover:text-foreground p-1 rounded hover:bg-secondary transition-colors"
            >
              {copiedId === note.dayId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" />
                  <span className="text-success text-[11px]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Formatted Markdown Body */}
        <div className="px-1 py-1.5">
          {renderContent(note.content)}
        </div>
      </div>

      {/* Edit Trigger Footer */}
      <div className="flex justify-between items-center mt-6 pt-3.5 border-t border-border/40 text-xs">
        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider bg-secondary px-2 py-0.5 rounded border border-border/40">
          {note.pattern}
        </span>
        <button
          onClick={() => navigate(`/roadmaps/${activeTrackId}/day/${note.dayId}`)}
          className="flex items-center gap-1 font-bold text-primary hover:text-primary/80 transition-colors select-none"
        >
          <span>Edit Workspace</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </Card>
  );
};
