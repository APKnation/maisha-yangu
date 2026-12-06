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
}

export interface RangeSummary {
  startDate: string;
  endDate: string;
  sessions: number;
  buyIn: number;
  cashOut: number;
  profit: number;
  durationHours: number;
  deposits: number;
  withdrawals: number;
  netBankroll: number;
}
