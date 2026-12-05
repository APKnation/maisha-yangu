import { User } from '../users/user.entity.js';
export type GameType = 'cash' | 'tournament';
export declare class Session {
    id: string;
    userId: string;
    user: User;
    date: string;
    gameType: GameType;
    stakes: string;
    buyIn: number;
    cashOut: number | null;
    durationMinutes: number;
    location: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    get profit(): number | null;
}
