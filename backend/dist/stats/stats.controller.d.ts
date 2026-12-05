import { StatsService } from './stats.service.js';
import { DailySummary, RangeSummary } from './stats.service.js';
export declare class StatsController {
    private readonly statsService;
    constructor(statsService: StatsService);
    getDailySummary(user: {
        id: string;
    }, date: string): Promise<DailySummary>;
    getRangeSummary(user: {
        id: string;
    }, startDate: string, endDate: string): Promise<RangeSummary>;
}
