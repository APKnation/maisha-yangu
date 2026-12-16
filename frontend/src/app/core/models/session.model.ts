export type GameType = 'cash' | 'tournament';

export interface PokerSession {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  gameType: GameType;
  stakes: string;
  buyIn: number;
  cashOut: number | null;
  durationMinutes: number;
  location: string | null;
  notes: string | null;
  profit: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSessionDto {
  date: string;
  gameType: GameType;
  stakes: string;
  buyIn: number;
  cashOut?: number | null;
  durationMinutes?: number;
  location?: string | null;
  notes?: string | null;
}

export interface UpdateSessionDto extends Partial<CreateSessionDto> {}

export interface SessionFilters {
  gameType?: GameType;
  startDate?: string;
  endDate?: string;
}

export interface DailySummary {
  date: string;
  sessions: number;
  buyIn: number;
  cashOut: number;
  profit: number;
  durationMinutes: number;
  deposits: number;
  withdrawals: number;
  netBankroll: number;
  mood: number | null;
}

export interface RangeSummary {
  startDate: string;
  endDate: string;
  sessions: number;
  buyIn: number;
  cashOut: number;
  profit: number;
  roi: number | null;
  durationHours: number;
  deposits: number;
  withdrawals: number;
  netBankroll: number;
  byDate: Array<{ date: string; sessions: number; profit: number }>;
  moodPerformance: Array<{
    mood: number;
    label: string;
    days: number;
    sessions: number;
    profit: number;
  }>;
}
