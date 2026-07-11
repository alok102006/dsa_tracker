export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'completion' | 'streak' | 'problems' | 'problems_pattern' | 'study_time';
  threshold: number;
  targetPattern?: string;
  icon: string;
}

export interface UserAchievement {
  achievementId: string;
  unlockedAt: string; // ISO date string
}
