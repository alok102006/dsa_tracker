import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, ArrowLeft, Award, Flame, CheckSquare } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { AchievementCard } from '../components/ui/AchievementCard';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';

export const Achievements: React.FC = () => {
  const { activeTrack, progress, achievements, unlockedAchievements } = useTracker();
  const navigate = useNavigate();

  // 1. Calculate values for checking unlocked progress
  const completedDaysCount = Object.values(progress.dayProgress).filter(d => d.completed).length;
  const problemsSolvedCount = progress.completedProblems.length;
  const longestStreak = progress.longestStreak;
  const totalStudyMinutes = progress.studyTime.reduce((sum, entry) => sum + entry.duration, 0);

  const solvedPatternsCount: Record<string, number> = {};
  if (activeTrack) {
    const solvedIds = new Set(progress.completedProblems);
    activeTrack.weeks.forEach(w => {
      w.days.forEach(d => {
        d.problems.forEach(p => {
          if (solvedIds.has(p.id)) {
            solvedPatternsCount[p.pattern] = (solvedPatternsCount[p.pattern] || 0) + 1;
          }
        });
      });
    });
  }

  const getMetricValue = (category: string, targetPattern?: string) => {
    switch (category) {
      case 'completion':
        return completedDaysCount;
      case 'problems':
        return problemsSolvedCount;
      case 'streak':
        return longestStreak;
      case 'study_time':
        return totalStudyMinutes;
      case 'problems_pattern':
        return solvedPatternsCount[targetPattern || ''] || 0;
      default:
        return 0;
    }
  };

  const unlockedMap = new Map(unlockedAchievements.map(a => [a.achievementId, a.unlockedAt]));

  // Categorize achievements
  const unlockedList = achievements.filter(ach => unlockedMap.has(ach.id));
  const lockedList = achievements.filter(ach => !unlockedMap.has(ach.id));

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header back navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <Trophy className="w-8 h-8 text-amber-500" />
          <span>Trophy Cabinet</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Track your coding milestones, consistency records, and study streaks.</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StatCard
          title="Milestones Unlocked"
          value={`${unlockedAchievements.length} / ${achievements.length}`}
          icon={<Trophy className="w-5 h-5" />}
          description="Total medals earned"
          color="bg-amber-500"
        />
        <StatCard
          title="Longest Streak"
          value={`${longestStreak} Days`}
          icon={<Flame className="w-5 h-5" />}
          description="Consecutive study record"
          color="bg-purple-600"
        />
        <StatCard
          title="Total Practice Solved"
          value={`${problemsSolvedCount} Problems`}
          icon={<CheckSquare className="w-5 h-5" />}
          description="Total problems solved"
          color="bg-success"
        />
      </div>

      {/* Unlocked Achievements */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Unlocked Medals ({unlockedList.length})</h3>
        {unlockedList.length === 0 ? (
          <Card className="text-center py-10 border-dashed border-2 text-muted-foreground flex flex-col items-center justify-center">
            <Trophy className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm font-semibold">No achievements unlocked yet</p>
            <p className="text-xs mt-1">Complete your first study day or solve problems to earn your first medal!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {unlockedList.map(ach => (
              <AchievementCard
                key={ach.id}
                achievement={ach}
                unlocked={true}
                unlockedAt={unlockedMap.get(ach.id)}
                currentValue={getMetricValue(ach.category, ach.targetPattern)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Locked Achievements */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Milestones In Progress ({lockedList.length})</h3>
        {lockedList.length === 0 ? (
          <Card className="text-center py-10 border-dashed border-2 text-success flex flex-col items-center justify-center">
            <Award className="w-10 h-10 mb-2 opacity-55" />
            <p className="text-sm font-semibold">Congratulations! 🎉</p>
            <p className="text-xs mt-1">You have unlocked all achievements in the catalog!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {lockedList.map(ach => (
              <AchievementCard
                key={ach.id}
                achievement={ach}
                unlocked={false}
                currentValue={getMetricValue(ach.category, ach.targetPattern)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
