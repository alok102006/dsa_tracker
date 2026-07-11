import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, hoverEffect = false, className = '', ...props }) => {
  return (
    <div
      className={`bg-card text-card-foreground border border-border/80 rounded-2xl p-5 shadow-premium transition-all duration-300 ${
        hoverEffect ? 'hover:shadow-lg hover:border-border/100 shadow-premium-hover cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
