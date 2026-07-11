import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
   LayoutDashboard,
   Map,
   BarChart3,
   FileText,
   Settings,
   Trophy,
   Code2,
   ChevronLeft,
   ChevronRight,
   RefreshCw,
   Search,
   Flame,
   X,
} from 'lucide-react';
import { useTracker } from '../../context/TrackerContext';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  onSearchOpen: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onSearchOpen,
}) => {
  const { progress } = useTracker();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/roadmaps', label: 'Roadmaps', icon: <Map className="w-4 h-4" /> },
    { to: '/statistics', label: 'Statistics', icon: <BarChart3 className="w-4 h-4" /> },
    { to: '/revision', label: 'Revision', icon: <RefreshCw className="w-4 h-4" /> },
    { to: '/notes', label: 'Notes', icon: <FileText className="w-4 h-4" /> },
    { to: '/achievements', label: 'Achievements', icon: <Trophy className="w-4 h-4" /> },
    { to: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-card border-r border-border/80 flex flex-col transition-all duration-300 z-40 shadow-premium ${
        collapsed ? 'w-20' : 'w-64'
      } ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
    >
      {/* Brand Logo Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-border/80 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 rounded-xl bg-primary text-primary-foreground shrink-0 glow-primary">
            <Code2 className="w-4 h-4" />
          </div>
          {!collapsed && (
            <span className="font-extrabold text-sm tracking-tight bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent truncate select-none">
              DSA Prep Tracker
            </span>
          )}
        </div>

        {/* Desktop Collapse Trigger */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg border border-border bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground md:flex hidden transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        {/* Mobile Close Drawer Button */}
        <button
          onClick={() => setMobileOpen(false)}
          className="p-1.5 rounded-lg border border-border bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground md:hidden flex"
          title="Close Menu"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto select-none">
        
        {/* Inline Search Button Trigger */}
        <button
          onClick={() => {
            setMobileOpen(false);
            onSearchOpen();
          }}
          className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/70 transition-all select-none`}
        >
          <div className="shrink-0 p-1 rounded-lg bg-secondary/65 border border-border/60">
            <Search className="w-3.5 h-3.5" />
          </div>
          {(!collapsed || mobileOpen) && <span>Search Palette</span>}
        </button>

        <div className="h-px bg-border/50 my-2" />

        {navItems.map(item => {
          const isActive = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleLinkClick}
              className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 select-none ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm glow-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/70'
              }`}
            >
              <div className={`shrink-0 p-1 rounded-lg transition-colors ${isActive ? 'bg-primary-foreground/15 text-primary-foreground' : 'bg-secondary/65 border border-border/60'}`}>
                {item.icon}
              </div>
              {(!collapsed || mobileOpen) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Streak Summary Info at the Bottom */}
      <div className="p-4 border-t border-border/80 bg-muted/10 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 shrink-0">
            <Flame className="w-4 h-4 fill-amber-500" />
          </div>
          {(!collapsed || mobileOpen) && (
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Consistency</p>
              <p className="text-xs font-bold truncate text-foreground">{progress.currentStreak} Day Streak</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

