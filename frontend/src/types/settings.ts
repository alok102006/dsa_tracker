export interface Settings {
  version: string;
  theme: 'light' | 'dark';
  username: string;
  targetCompletionDate?: string;
  dailyGoalMinutes: number;
  preferredLanguage?: string;
  updatedAt?: string;
}
