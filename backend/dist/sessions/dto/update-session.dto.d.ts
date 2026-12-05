import type { GameType } from '../session.entity.js';
export declare class UpdateSessionDto {
    date?: string;
    gameType?: GameType;
    stakes?: string;
    buyIn?: number;
    cashOut?: number | null;
    durationMinutes?: number;
    location?: string | null;
    notes?: string | null;
}
