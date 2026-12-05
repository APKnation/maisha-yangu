export type MoodRating = 1 | 2 | 3 | 4 | 5;
export declare const MOOD_LABELS: Record<MoodRating, string>;
export declare class DaybookEntry {
    id: string;
    userId: string;
    date: string;
    mood: MoodRating;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    get moodLabel(): string;
}
