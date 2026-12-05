import type { MoodRating } from '../daybook-entry.entity.js';
export declare class UpdateDaybookEntryDto {
    date?: string;
    mood?: MoodRating;
    notes?: string | null;
}
