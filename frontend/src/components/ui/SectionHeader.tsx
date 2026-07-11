import React from 'react';

interface SectionHeaderProps {
  title: string;
  badge?: string | number;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  badge,
  action,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between border-b border-border pb-3 mb-5 ${className}`}>
      <div className="flex items-center gap-2.5">
        <h2 className="text-xl font-bold tracking-tight text-foreground">{title}</h2>
        {badge !== undefined && (
          <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-md bg-secondary text-secondary-foreground border border-border">
            {badge}
          </span>
        )}
      </div>
      {action && <div className="flex items-center">{action}</div>}
    </div>
  );
};
