import type { MoodRating } from '../daybook-entry.entity.js';
export declare class CreateDaybookEntryDto {
    date: string;
    mood: MoodRating;
    notes?: string | null;
}
