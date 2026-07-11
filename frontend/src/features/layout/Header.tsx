import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sun, Moon, ChevronDown, Menu, Flame } from 'lucide-react';
import { useTracker } from '../../context/TrackerContext';

interface HeaderProps {
  onSearchOpen: () => void;
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSearchOpen, onMenuClick }) => {
  const { allTracks, activeTrackId, changeTrack, settings, updateSettings, progress, syncStatus, logoutUser } = useTracker();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const activeTrackTitle = allTracks.find(t => t.id === activeTrackId)?.title || 'Select Track';

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const handleTrackChange = (trackId: string) => {
    changeTrack(trackId);
    setDropdownOpen(false);
    navigate(`/roadmaps/${trackId}`);
  };

  return (
    <header className="h-16 border-b border-border/80 bg-card/80 backdrop-blur-md flex items-center justify-between px-4 md:px-6 sticky top-0 z-20 transition-all select-none">
      
      {/* Left section: Hamburger Menu (Mobile) & Track Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg border border-border bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground md:hidden shrink-0"
          title="Open Menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Roadmap Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 px-3 py-1.5 md:px-4 md:py-2 rounded-xl bg-secondary/80 text-xs md:text-sm font-semibold hover:bg-secondary border border-border transition-all"
          >
            <span className="truncate max-w-[120px] sm:max-w-none">{activeTrackTitle}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
              <div className="absolute left-0 mt-2 w-64 bg-card border border-border/90 rounded-2xl shadow-xl py-1.5 z-20 animate-in fade-in slide-in-from-top-2 duration-150">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider px-4 py-1.5 border-b border-border/60">
                  Switch Track
                </p>
                {allTracks.map(track => (
                  <button
                    key={track.id}
                    onClick={() => handleTrackChange(track.id)}
                    className={`w-full text-left px-4 py-2.5 text-xs md:text-sm transition-colors ${
                      track.id === activeTrackId
                        ? 'bg-primary/10 text-primary font-bold'
                        : 'hover:bg-accent hover:text-foreground text-muted-foreground'
                    }`}
                  >
                    {track.title}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Section: Search & Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Global Search trigger bar */}
        <button
          onClick={onSearchOpen}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 md:py-2 rounded-xl bg-secondary/60 text-muted-foreground hover:text-foreground border border-border/70 hover:bg-secondary/90 text-xs md:text-sm w-36 md:w-56 transition-all duration-200 text-left cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Search (⌘K)...</span>
        </button>

        {/* Small Search icon only button on mobile */}
        <button
          onClick={onSearchOpen}
          className="sm:hidden p-2 rounded-xl border border-border bg-secondary text-muted-foreground hover:text-foreground"
          title="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Sync Status Indicator */}
        {(() => {
          switch (syncStatus) {
            case 'saving':
              return (
                <span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-1 rounded-xl border border-amber-500/15 animate-pulse shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="hidden xs:inline">Saving...</span>
                </span>
              );
            case 'saved':
              return (
                <span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-xl border border-emerald-500/15 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="hidden xs:inline">Saved ✓</span>
                </span>
              );
            case 'offline':
              return (
                <span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-muted-foreground bg-secondary/80 px-2 py-1 rounded-xl border border-border shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                  <span className="hidden xs:inline">Offline</span>
                </span>
              );
            case 'failed':
              return (
                <span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-rose-500 bg-rose-500/10 px-2 py-1 rounded-xl border border-rose-500/15 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span className="hidden xs:inline">Sync Failed</span>
                </span>
              );
            default:
              return null;
          }
        })()}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-border bg-secondary/80 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          title="Toggle Theme"
        >
          {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* User profile & Streak pill */}
        <div className="flex items-center gap-2 border-l border-border/80 pl-2">
          {/* Streak Flame Pill (highly visible) */}
          <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 px-2 py-1 rounded-xl text-xs font-bold shrink-0">
            <Flame className="w-3.5 h-3.5 fill-amber-500" />
            <span>{progress.currentStreak}</span>
          </div>

          <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs md:text-sm border border-primary/20 shrink-0 uppercase">
            {settings.username.slice(0, 2)}
          </div>

          <button
            onClick={() => logoutUser()}
            className="text-[10px] md:text-xs font-bold text-muted-foreground hover:text-rose-500 px-2 py-1.5 rounded-lg hover:bg-secondary transition-colors shrink-0"
            title="Log Out"
          >
            Log Out
          </button>
        </div>
      </div>
    </header>
  );
};

