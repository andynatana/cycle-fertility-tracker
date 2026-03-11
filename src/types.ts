export type PregnancyGoal = 'conceive' | 'track';

export interface UserProfile {
  age: number;
  avgCycleLength: number;
  avgPeriodDuration: number;
  lastPeriodStartDate: string; // YYYY-MM-DD
  goal: PregnancyGoal;
}

export type PeriodFlow = 'light' | 'medium' | 'heavy' | 'spotting';
export type CervicalMucus = 'dry' | 'sticky' | 'creamy' | 'egg_white';

export interface DailyLog {
  date: string; // YYYY-MM-DD
  periodFlow?: PeriodFlow;
  symptoms: string[];
  temperature?: number;
  cervicalMucus?: CervicalMucus;
  notes?: string;
}

export interface AppState {
  profile: UserProfile | null;
  logs: Record<string, DailyLog>;
}
