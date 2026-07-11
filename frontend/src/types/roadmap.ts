export type ResourceType = 'Video' | 'Article' | 'Cheat Sheet' | 'Visualization' | 'Reference Notes';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Mixed';

export interface Resource {
  id: string;
  type: ResourceType;
  title: string;
  url: string;
  channel?: string;
  duration?: string;
  order?: number;
  thumbnail?: string;
}

export interface Problem {
  id: string;
  title: string;
  platform: string;
  difficulty: Difficulty;
  url: string;
  pattern: string;
  estimatedSolvingTime: number; // in minutes
  companies?: string[];
  tags?: string[];
}

export interface Day {
  id: string;
  dayNumber: number;
  topic: string;
  difficulty: Difficulty;
  estimatedTime: string;
  objective: string;
  learningGoals: string[];
  resources: Resource[];
  problems: Problem[];
}

export interface Week {
  id: string;
  weekNumber: number;
  title: string;
  days: Day[];
}

export interface Track {
  id: string;
  title: string;
  description: string;
  version: string;
  weeks: Week[];
}
