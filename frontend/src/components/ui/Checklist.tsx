import React from 'react';
import { Play, Code, FileText, MessageSquare, CheckSquare, Square } from 'lucide-react';

interface ChecklistItemProps {
  id: string;
  label: string;
  completed: boolean;
  onChange: (completed: boolean) => void;
  type: 'video' | 'problem' | 'note' | 'reflection' | 'day';
  subText?: string;
}

export const ChecklistItem: React.FC<ChecklistItemProps> = ({
  label,
  completed,
  onChange,
  type,
  subText,
}) => {
  const icons = {
    video: <Play className={`w-4 h-4 ${completed ? 'text-primary' : 'text-muted-foreground'}`} />,
    problem: <Code className={`w-4 h-4 ${completed ? 'text-success' : 'text-muted-foreground'}`} />,
    note: <FileText className={`w-4 h-4 ${completed ? 'text-warning' : 'text-muted-foreground'}`} />,
    reflection: <MessageSquare className={`w-4 h-4 ${completed ? 'text-accent-foreground' : 'text-muted-foreground'}`} />,
    day: <Play className={`w-4 h-4 ${completed ? 'text-primary' : 'text-muted-foreground'}`} />, // Fallback
  };

  return (
    <div
      onClick={() => onChange(!completed)}
      className={`flex items-center gap-3.5 p-3.5 rounded-lg border border-border cursor-pointer select-none transition-all duration-200 ${
        completed
          ? 'bg-primary/5 border-primary/20 hover:bg-primary/10'
          : 'bg-card hover:bg-accent/40'
      }`}
    >
      <button className="focus:outline-none transition-transform duration-100 active:scale-90">
        {completed ? (
          <CheckSquare className="w-5 h-5 text-primary fill-primary/10" />
        ) : (
          <Square className="w-5 h-5 text-muted-foreground hover:text-foreground" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium transition-colors ${completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
          {label}
        </p>
        {subText && <p className="text-xs text-muted-foreground mt-0.5">{subText}</p>}
      </div>

      <div className={`p-2 rounded-md ${completed ? 'bg-primary/10' : 'bg-secondary'}`}>
        {icons[type]}
      </div>
    </div>
  );
};
