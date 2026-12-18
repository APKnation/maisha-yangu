import type { ClientProxy } from '@nestjs/microservices';
import { BankrollService } from './bankroll.service.js';
import type { TransactionFilters } from './bankroll.service.js';
import type { DepositDto } from './dto/deposit.dto.js';
import type { WithdrawalDto } from './dto/withdrawal.dto.js';
type Range = {
    userId: string;
    startDate?: string;
    endDate?: string;
};
export declare class BankrollController {
    private readonly bankroll;
    private readonly sessions;
    constructor(bankroll: BankrollService, sessions: ClientProxy);
    ping(): string;
    deposit(data: {
        userId: string;
        dto: DepositDto;
    }): Promise<import("./dto/transaction-response.dto.js").TransactionResponseDto>;
    withdrawal(data: {
        userId: string;
        dto: WithdrawalDto;
    }): Promise<import("./dto/transaction-response.dto.js").TransactionResponseDto>;
    findAll(filters: TransactionFilters): Promise<import("./dto/transaction-response.dto.js").TransactionResponseDto[]>;
    balance({ userId }: {
        userId: string;
    }): Promise<{
        balance: number;
        cashFlow: number;
        sessionProfit: number;
    }>;
    totals({ userId, startDate, endDate }: Range): Promise<{
        deposits: number;
        withdrawals: number;
        net: number;
        sessionProfit: number;
    }>;
    update(data: {
        id: string;
        userId: string;
        dto: Partial<WithdrawalDto>;
    }): Promise<import("./dto/transaction-response.dto.js").TransactionResponseDto>;
    remove({ id, userId }: {
        id: string;
        userId: string;
    }): Promise<{
        message: string;
    }>;
}
export {};
