import type { ClientProxy } from '@nestjs/microservices';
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
export interface MoodPerformance {
    mood: number;
    label: string;
    days: number;
    sessions: number;
    profit: number;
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
    byDate: Array<{
        date: string;
        sessions: number;
        profit: number;
    }>;
    moodPerformance: MoodPerformance[];
}
export declare class StatsService {
    private readonly sessions;
    private readonly bankroll;
    private readonly journal;
    constructor(sessions: ClientProxy, bankroll: ClientProxy, journal: ClientProxy);
    getDailySummary(userId: string, date: string): Promise<DailySummary>;
    getRangeSummary(userId: string, startDate: string, endDate: string): Promise<RangeSummary>;
    private gather;
    private byMood;
}
