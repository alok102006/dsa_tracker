import React from 'react';
import { Card } from './Card';

interface EmptyStateProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon, action }) => {
  return (
    <Card className="flex flex-col items-center justify-center text-center p-8 border-dashed border-2 border-border bg-transparent min-h-[300px]">
      <div className="p-4 rounded-full bg-secondary border border-border text-muted-foreground mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6 leading-relaxed">{description}</p>
      {action && <div>{action}</div>}
    </Card>
  );
};
