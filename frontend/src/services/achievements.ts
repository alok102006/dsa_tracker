import type { Achievement, UserAchievement } from '../types/achievement';
import type { UserProgress } from '../types/progress';

export const evaluateAchievements = (
  catalog: Achievement[],
  progress: UserProgress,
  unlocked: UserAchievement[],
  todayStr: string
): { newUnlocked: UserAchievement[]; allUnlocked: UserAchievement[] } => {
  const newlyUnlocked: UserAchievement[] = [];
  const unlockedIds = new Set(unlocked.map(u => u.achievementId));

  // Compute metrics
  const completedDaysCount = Object.values(progress.dayProgress).filter(d => d.completed).length;
  const problemsSolvedCount = progress.completedProblems.length;
  const longestStreak = progress.longestStreak;
  const totalStudyTime = progress.studyTime.reduce((sum, entry) => sum + entry.duration, 0);

  // Frequency of solved problems by pattern
  // Note: we don't have problem patterns inside progress.completedProblems, but we can evaluate it if we cross-reference the active track.
  // Wait, let's pass a helper to get patterns or we can scan patterns if we have a lookup.
  // Let's implement pattern counting. If we don't have patterns immediately, we can check how many solved problems are under that pattern.
  // In order to count patterns, we can look up completed problems patterns.
  // Let's build a simple helper inside the evaluator.
  
  for (const ach of catalog) {
    if (unlockedIds.has(ach.id)) continue;

    let qualifies = false;

    switch (ach.category) {
      case 'completion':
        qualifies = completedDaysCount >= ach.threshold;
        break;
      case 'streak':
        qualifies = longestStreak >= ach.threshold;
        break;
      case 'problems':
        qualifies = problemsSolvedCount >= ach.threshold;
        break;
      case 'study_time':
        qualifies = totalStudyTime >= ach.threshold;
        break;
      case 'problems_pattern':
        // For this, we count solved problems under pattern by matching against a standard set or checking metadata.
        // If we don't have pattern mapping context, we can approximate it or count LeetCode patterns that match the pattern.
        // Let's pass the track lookup or a count of completed problems matching that pattern.
        // To be safe, we will count completed problems of the track that match the pattern.
        // (We can pass the count directly as an argument, or pass solvedPatterns count).
        break;
    }

    if (qualifies) {
      newlyUnlocked.push({
        achievementId: ach.id,
        unlockedAt: todayStr,
      });
    }
  }

  // Handle problems_pattern check by evaluating pattern list passed from the context
  // Let's create an overloaded evaluator or just calculate patterns in context and feed it.
  return {
    newUnlocked: newlyUnlocked,
    allUnlocked: [...unlocked, ...newlyUnlocked],
  };
};

export const evaluateAchievementsWithPatterns = (
  catalog: Achievement[],
  progress: UserProgress,
  unlocked: UserAchievement[],
  solvedPatternsCount: Record<string, number>,
  todayStr: string
): { newUnlocked: UserAchievement[]; allUnlocked: UserAchievement[] } => {
  const newlyUnlocked: UserAchievement[] = [];
  const unlockedIds = new Set(unlocked.map(u => u.achievementId));

  const completedDaysCount = Object.values(progress.dayProgress).filter(d => d.completed).length;
  const problemsSolvedCount = progress.completedProblems.length;
  const longestStreak = progress.longestStreak;
  const totalStudyTime = progress.studyTime.reduce((sum, entry) => sum + entry.duration, 0);

  for (const ach of catalog) {
    if (unlockedIds.has(ach.id)) continue;

    let qualifies = false;

    if (ach.category === 'completion') {
      qualifies = completedDaysCount >= ach.threshold;
    } else if (ach.category === 'streak') {
      qualifies = longestStreak >= ach.threshold;
    } else if (ach.category === 'problems') {
      qualifies = problemsSolvedCount >= ach.threshold;
    } else if (ach.category === 'study_time') {
      qualifies = totalStudyTime >= ach.threshold;
    } else if (ach.category === 'problems_pattern') {
      const count = solvedPatternsCount[ach.targetPattern || ''] || 0;
      qualifies = count >= ach.threshold;
    }

    if (qualifies) {
      newlyUnlocked.push({
        achievementId: ach.id,
        unlockedAt: todayStr,
      });
    }
  }

  return {
    newUnlocked: newlyUnlocked,
    allUnlocked: [...unlocked, ...newlyUnlocked],
  };
};
