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
    private readonly finance?;
    private readonly household?;
    private readonly health?;
    private readonly transport?;
    private readonly business?;
    private readonly learning?;
    private readonly social?;
    private readonly assets?;
    private readonly time?;
    private readonly goals?;
    constructor(sessions: ClientProxy, bankroll: ClientProxy, journal: ClientProxy, finance?: ClientProxy | undefined, household?: ClientProxy | undefined, health?: ClientProxy | undefined, transport?: ClientProxy | undefined, business?: ClientProxy | undefined, learning?: ClientProxy | undefined, social?: ClientProxy | undefined, assets?: ClientProxy | undefined, time?: ClientProxy | undefined, goals?: ClientProxy | undefined);
    getDailySummary(userId: string, date: string): Promise<DailySummary>;
    getRangeSummary(userId: string, startDate: string, endDate: string): Promise<RangeSummary>;
    getLifeOverview(userId: string, startDate: string, endDate: string): Promise<{
        period: {
            startDate: string;
            endDate: string;
        };
        pokerAndBankroll: RangeSummary;
        finance: unknown;
        household: unknown;
        health: unknown;
        transport: unknown;
        business: unknown;
        learning: unknown;
        social: unknown;
        assets: unknown;
        time: unknown;
        goals: unknown;
    }>;
    private gather;
    private byMood;
}
