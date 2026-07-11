import React from 'react';
import { ExternalLink, CheckCircle2, Circle, Clock, Building } from 'lucide-react';
import type { Problem } from '../../types/roadmap';
import { Card } from './Card';
import { Badge } from './Badge';

interface ProblemCardProps {
  problem: Problem;
  solved: boolean;
  onToggleSolved: () => void;
}

export const ProblemCard: React.FC<ProblemCardProps> = ({ problem, solved, onToggleSolved }) => {
  const difficultyColors = {
    Easy: 'success' as const,
    Medium: 'warning' as const,
    Hard: 'danger' as const,
    Mixed: 'info' as const,
  };

  return (
    <Card
      className={`relative overflow-hidden transition-all duration-300 ${
        solved ? 'border-success/30 bg-success/[0.01] dark:bg-success/[0.02]' : 'border-border/80'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Left Side: Checkbox & Info */}
        <div className="flex items-start gap-3.5 min-w-0">
          {/* Solved Status Checkbox */}
          <button
            onClick={onToggleSolved}
            className="mt-1 focus:outline-none transition-transform duration-100 active:scale-95 shrink-0"
            title={solved ? "Mark problem unsolved" : "Mark problem solved"}
          >
            {solved ? (
              <CheckCircle2 className="w-5 h-5 text-success fill-success/15" />
            ) : (
              <Circle className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" />
            )}
          </button>

          {/* Details */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider bg-secondary/80 px-2 py-0.5 rounded-md border border-border/40">
                {problem.platform}
              </span>
              <Badge variant={difficultyColors[problem.difficulty]}>{problem.difficulty}</Badge>
              <Badge variant="info">{problem.pattern}</Badge>
            </div>

            <h4 className={`text-base font-bold truncate ${solved ? 'line-through text-muted-foreground font-medium' : 'text-foreground'}`}>
              {problem.title}
            </h4>

            {/* Sub-metadata */}
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2.5 text-xs text-muted-foreground font-medium">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                <span>{problem.estimatedSolvingTime} mins</span>
              </div>

              {problem.companies && problem.companies.length > 0 && (
                <div className="flex items-center gap-1.5 max-w-[220px] truncate">
                  <Building className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{problem.companies.join(', ')}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Action Button */}
        <div className="sm:shrink-0 flex items-center justify-end">
          <a
            href={problem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-bold shadow-sm glow-primary w-full sm:w-auto text-center justify-center transition-all select-none hover:shadow"
          >
            <span>Solve</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </Card>
  );
};

