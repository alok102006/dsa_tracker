import type { Difficulty } from './roadmap';

export interface RevisionItem {
  id: string;
  problemId: string;
  problemTitle: string;
  difficulty: Difficulty;
  pattern: string;
  url: string;
  platform: string;
  intervalStage: number; // 0 (1 day), 1 (3 days), 2 (7 days), 3 (15 days), 4 (30 days)
  dueDate: string; // ISO string 'YYYY-MM-DD'
  completedAt?: string; // ISO date string when completed
}

export interface DayStudyTime {
  date: string; // 'YYYY-MM-DD'
  duration: number; // in minutes
}

export interface DayProgress {
  dayId: string;
  completed: boolean;
  completedAt?: string;
  reflection?: string;
  actualTimeSpent?: number; // in minutes
  checklistItems: string[]; // checklist item ids that are completed
}

export interface UserNote {
  dayId: string;
  content: string;
  updatedAt: string;
}

export interface UserProgress {
  version: string;
  userId: string;
  trackId: string;
  completedResources: string[]; // resource IDs
  completedProblems: string[]; // problem IDs
  dayProgress: Record<string, DayProgress>; // dayId -> DayProgress
  notes: Record<string, UserNote>; // dayId -> UserNote
  revisions: RevisionItem[];
  currentStreak: number;
  longestStreak: number;
  lastActiveDate?: string; // 'YYYY-MM-DD'
  studyTime: DayStudyTime[]; // historical logs
  updatedAt?: string; // ISO timestamp
}
