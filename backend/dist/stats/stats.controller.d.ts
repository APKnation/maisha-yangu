import { StatsService } from './stats.service.js';
export declare class StatsController {
    private readonly stats;
    constructor(stats: StatsService);
    ping(): string;
    daily(data: {
        userId: string;
        date: string;
    }): Promise<import("./stats.service.js").DailySummary>;
    range(data: {
        userId: string;
        startDate: string;
        endDate: string;
    }): Promise<import("./stats.service.js").RangeSummary>;
}
