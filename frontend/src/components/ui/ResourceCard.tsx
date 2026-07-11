import React from 'react';
import { ExternalLink, CheckCircle2, Circle, Play, FileText, Layout, Info, PlayCircle } from 'lucide-react';
import type { Resource } from '../../types/roadmap';
import { Card } from './Card';
import { Badge } from './Badge';

interface ResourceCardProps {
  resource: Resource;
  completed: boolean;
  onToggleCompleted: () => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ resource, completed, onToggleCompleted }) => {
  const getResourceIcon = () => {
    switch (resource.type) {
      case 'Video':
        return <PlayCircle className="w-5 h-5 text-primary shrink-0" />;
      case 'Cheat Sheet':
        return <Layout className="w-5 h-5 text-warning shrink-0" />;
      case 'Article':
      case 'Reference Notes':
        return <FileText className="w-5 h-5 text-success shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-muted-foreground shrink-0" />;
    }
  };

  const getResourceTypeVariant = () => {
    switch (resource.type) {
      case 'Video':
        return 'primary' as const;
      case 'Cheat Sheet':
        return 'warning' as const;
      case 'Article':
      case 'Reference Notes':
        return 'success' as const;
      default:
        return 'secondary' as const;
    }
  };

  const isVideo = resource.type === 'Video';

  return (
    <Card
      className={`transition-all duration-300 ${
        completed ? 'border-primary/20 bg-primary/[0.01]' : 'border-border/80'
      }`}
    >
      <div className="flex flex-col sm:flex-row gap-4">
        
        {/* Left Side: Thumbnail for video OR standard icon for document */}
        {isVideo ? (
          <div className="relative w-full sm:w-36 h-20 bg-gradient-to-br from-primary/20 via-primary/5 to-accent/10 border border-border/85 rounded-xl flex items-center justify-center shrink-0 group overflow-hidden select-none">
            <div className="absolute inset-0 bg-primary/5 transition-opacity group-hover:opacity-0" />
            <Play className="w-6 h-6 text-primary fill-primary/10 transition-transform duration-200 group-hover:scale-110" />
            {resource.duration && (
              <span className="absolute bottom-1 right-1 text-[9px] font-extrabold bg-background/90 text-foreground px-1.5 py-0.5 rounded border border-border/40 select-none">
                {resource.duration}
              </span>
            )}
          </div>
        ) : (
          <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center shrink-0 mt-1">
            {getResourceIcon()}
          </div>
        )}

        {/* Content Details */}
        <div className="flex-1 min-w-0 flex gap-3">
          {/* Checkbox button */}
          <button
            onClick={onToggleCompleted}
            className="mt-1 focus:outline-none transition-transform duration-100 active:scale-95 shrink-0"
            title={completed ? "Mark resource incomplete" : "Mark resource complete"}
          >
            {completed ? (
              <CheckCircle2 className="w-5 h-5 text-primary fill-primary/15" />
            ) : (
              <Circle className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <Badge variant={getResourceTypeVariant()}>{resource.type}</Badge>
              {resource.channel && (
                <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider bg-secondary/80 px-2 py-0.5 rounded border border-border/40">
                  {resource.channel}
                </span>
              )}
            </div>

            <h4 className={`text-sm font-bold truncate ${completed ? 'line-through text-muted-foreground font-medium' : 'text-foreground'}`}>
              {resource.title}
            </h4>

            {isVideo && (
              <p className="text-[10px] text-muted-foreground mt-1.5 font-medium">
                Teacher: <span className="font-bold text-foreground/80">{resource.channel || 'Curated Tutor'}</span>
              </p>
            )}
          </div>
        </div>

        {/* Action Link Button */}
        <div className="sm:shrink-0 flex items-center justify-end">
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-accent hover:text-foreground text-xs font-bold w-full sm:w-auto text-center justify-center transition-all select-none border border-border/70"
          >
            <span>{isVideo ? 'Watch' : 'Open'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </Card>
  );
};

