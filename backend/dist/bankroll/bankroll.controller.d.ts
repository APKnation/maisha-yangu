import { BankrollService } from './bankroll.service.js';
import { DepositDto } from './dto/deposit.dto.js';
import { WithdrawalDto } from './dto/withdrawal.dto.js';
import { TransactionResponseDto } from './dto/transaction-response.dto.js';
import { TransactionFilters } from './bankroll.service.js';
export declare class BankrollController {
    private readonly bankrollService;
    constructor(bankrollService: BankrollService);
    deposit(user: {
        id: string;
    }, depositDto: DepositDto): Promise<TransactionResponseDto>;
    withdrawal(user: {
        id: string;
    }, withdrawalDto: WithdrawalDto): Promise<TransactionResponseDto>;
    findAll(user: {
        id: string;
    }, filters: TransactionFilters & {
        userId?: string;
    }): Promise<TransactionResponseDto[]>;
    getBalance(user: {
        id: string;
    }): Promise<{
        balance: number;
    }>;
    getTotals(user: {
        id: string;
    }, startDate?: string, endDate?: string): Promise<{
        deposits: number;
        withdrawals: number;
        net: number;
    }>;
    remove(user: {
        id: string;
    }, id: string): Promise<{
        message: string;
    }>;
}
