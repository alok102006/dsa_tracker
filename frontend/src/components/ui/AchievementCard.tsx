import React from 'react';
import { Footprints, LayoutGrid, Award, Flame, Clock, Trophy, Lock, CheckCircle2 } from 'lucide-react';
import type { Achievement } from '../../types/achievement';
import { Card } from './Card';
import { ProgressBar } from './ProgressBar';

interface AchievementCardProps {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt?: string;
  currentValue?: number;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({
  achievement,
  unlocked,
  unlockedAt,
  currentValue = 0,
}) => {
  const getIcon = () => {
    switch (achievement.icon) {
      case 'Footprints':
        return <Footprints className="w-5 h-5" />;
      case 'Grid':
        return <LayoutGrid className="w-5 h-5" />;
      case 'Award':
        return <Award className="w-5 h-5" />;
      case 'Flame':
        return <Flame className="w-5 h-5" />;
      case 'Clock':
        return <Clock className="w-5 h-5" />;
      default:
        return <Trophy className="w-5 h-5" />;
    }
  };

  const showProgress = !unlocked && achievement.threshold > 1;
  const percent = showProgress ? Math.min(100, (currentValue / achievement.threshold) * 100) : 0;

  const getCategoryLabel = () => {
    switch (achievement.category) {
      case 'completion':
        return 'Days Complete';
      case 'problems':
        return 'Problems Solved';
      case 'streak':
        return 'Days Streak';
      case 'study_time':
        return 'Mins Studied';
      case 'problems_pattern':
        return `${achievement.targetPattern} Problems`;
      default:
        return 'Target';
    }
  };

  return (
    <Card
      className={`relative overflow-hidden transition-all duration-300 ${
        unlocked
          ? 'border-success/20 bg-success/[0.01] dark:bg-success/[0.02] shadow-premium hover:border-success/30'
          : 'border-border/65 bg-card/60'
      }`}
    >
      <div className="flex gap-4">
        {/* Icon Container */}
        <div
          className={`p-3 rounded-2xl border shrink-0 transition-all ${
            unlocked
              ? 'bg-success/10 text-success border-success/20 glow-success'
              : 'bg-secondary text-muted-foreground border-border'
          }`}
        >
          {unlocked ? getIcon() : <Lock className="w-5 h-5 opacity-60" />}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h4 className={`text-sm font-bold truncate ${unlocked ? 'text-foreground font-extrabold' : 'text-foreground/75'}`}>
                {achievement.title}
              </h4>
              {unlocked && (
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {achievement.description}
            </p>
          </div>

          {/* Progress / Unlock Status footer */}
          <div className="mt-4">
            {unlocked ? (
              <p className="text-[10px] text-success/80 font-bold uppercase tracking-wider">
                Unlocked {unlockedAt}
              </p>
            ) : (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-semibold text-muted-foreground">
                  <span>Progress</span>
                  <span>{currentValue} / {achievement.threshold} {getCategoryLabel()}</span>
                </div>
                <ProgressBar value={percent} className="h-1" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
