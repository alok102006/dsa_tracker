import React from 'react';
import { Card } from './Card';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description?: string;
  trend?: {
    value: string | number;
    type: 'positive' | 'negative' | 'neutral';
  };
  color?: string; // Tailwind bg color class prefix, e.g. 'bg-primary'
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  description,
  trend,
  color = 'bg-primary',
}) => {
  const trendColors = {
    positive: 'text-success',
    negative: 'text-danger',
    neutral: 'text-muted-foreground',
  };

  return (
    <Card className="flex flex-col justify-between overflow-hidden relative">
      {/* Decorative subtle background gradient */}
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full filter blur-2xl opacity-10 ${color}`} />

      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
        <div className={`p-2.5 rounded-lg text-primary-foreground ${color}`}>
          {icon}
        </div>
      </div>

      <div>
        <h3 className="text-3xl font-extrabold tracking-tight mb-1">{value}</h3>
        
        <div className="flex items-center gap-2 mt-2">
          {trend && (
            <span className={`text-xs font-semibold ${trendColors[trend.type]}`}>
              {trend.type === 'positive' && '+'}
              {trend.value}
            </span>
          )}
          {description && (
            <span className="text-xs text-muted-foreground font-medium">{description}</span>
          )}
        </div>
      </div>
    </Card>
  );
};
