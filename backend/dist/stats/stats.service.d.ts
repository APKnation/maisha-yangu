import { Repository } from 'typeorm';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';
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
}
export interface RangeSummary {
    startDate: string;
    endDate: string;
    sessions: number;
    buyIn: number;
    cashOut: number;
    profit: number;
    durationHours: number;
    deposits: number;
    withdrawals: number;
    netBankroll: number;
}
export declare class StatsService {
    private readonly sessionRepository;
    private readonly transactionRepository;
    private readonly logger;
    constructor(sessionRepository: Repository<Session>, transactionRepository: Repository<BankrollTransaction>);
    getDailySummary(userId: string, date: string): Promise<DailySummary>;
    getRangeSummary(userId: string, startDate: string, endDate: string): Promise<RangeSummary>;
}
