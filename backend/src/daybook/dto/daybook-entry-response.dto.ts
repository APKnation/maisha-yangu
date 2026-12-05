import type { MoodRating, MOOD_LABELS } from '../daybook-entry.entity.js';

export class DaybookEntryResponseDto {
  id: string;
  userId: string;
  date: string;
  mood: MoodRating;
  moodLabel: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<DaybookEntryResponseDto>) {
    Object.assign(this, partial);
  }
}
