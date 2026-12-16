export type MoodRating = 1 | 2 | 3 | 4 | 5;

export interface DaybookEntry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  mood: MoodRating;
  moodLabel: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDaybookEntryDto {
  date: string;
  mood: MoodRating;
  notes?: string | null;
}

export interface UpdateDaybookEntryDto extends Partial<CreateDaybookEntryDto> {}

export interface DailyInsight {
  date: string;
  mood: MoodRating | null;
  label: string | null;
  notes: string | null;
  sessions: number | null;
  profit: number | null;
}

export interface WeeklyInsight {
  sessionProfit: number | null;
  startDate: string;
  endDate: string;
  entryCount: number;
  averageMood: number | null;
  moodTrend: 'improving' | 'declining' | 'stable' | null;
  bestDay: { date: string; mood: MoodRating; label: string } | null;
  worstDay: { date: string; mood: MoodRating; label: string } | null;
  daily: DailyInsight[];
}
