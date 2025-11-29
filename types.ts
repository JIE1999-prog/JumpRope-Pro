export interface JumpSession {
  id: string;
  count: number;
  timestamp: number;
}

export interface DailyProgress {
  date: string; // YYYY-MM-DD
  target: number;
  sessions: JumpSession[];
  isCompleted: boolean;
}

export interface EncouragementData {
  message: string;
  fact: string;
}

export type AppTheme = 'sakura' | 'dark';

export interface UserProfile {
  name: string;
  age: string;
  height: string;
  weight: string;
  goalWeight: string;
  avatarId?: number; 
  avatarUrl?: string | null;
  theme?: AppTheme; // New theme preference
}