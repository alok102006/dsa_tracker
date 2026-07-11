import React from 'react';

interface SkeletonLoaderProps {
  variant?: 'card' | 'line' | 'circle' | 'list';
  count?: number;
  className?: string;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  variant = 'line',
  count = 1,
  className = '',
}) => {
  const getStyles = () => {
    switch (variant) {
      case 'circle':
        return 'rounded-full w-12 h-12';
      case 'card':
        return 'rounded-xl h-40 w-full';
      case 'list':
        return 'rounded-lg h-14 w-full';
      default:
        return 'rounded h-4 w-full';
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`animate-pulse bg-muted/30 border border-muted/20 ${getStyles()} ${className}`}
        />
      ))}
    </div>
  );
};
