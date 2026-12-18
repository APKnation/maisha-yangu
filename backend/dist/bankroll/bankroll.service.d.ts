import { Repository } from 'typeorm';
import { BankrollTransaction } from './transaction.entity.js';
import { DepositDto } from './dto/deposit.dto.js';
import { WithdrawalDto } from './dto/withdrawal.dto.js';
import { TransactionResponseDto } from './dto/transaction-response.dto.js';
export type TransactionFilters = {
    userId: string;
    type?: 'deposit' | 'withdrawal';
    category?: 'purchase' | 'service' | 'cash_out' | 'other';
    startDate?: string;
    endDate?: string;
};
export declare class BankrollService {
    private readonly transactionRepository;
    private readonly logger;
    constructor(transactionRepository: Repository<BankrollTransaction>);
    deposit(userId: string, depositDto: DepositDto): Promise<TransactionResponseDto>;
    withdrawal(userId: string, withdrawalDto: WithdrawalDto): Promise<TransactionResponseDto>;
    findAll(userId: string, filters: TransactionFilters): Promise<TransactionResponseDto[]>;
    findOne(id: string, userId: string): Promise<TransactionResponseDto>;
    update(id: string, userId: string, dto: Partial<WithdrawalDto>): Promise<TransactionResponseDto>;
    remove(id: string, userId: string): Promise<void>;
    getBalance(userId: string): Promise<number>;
    getTotals(userId: string, startDate?: string, endDate?: string): Promise<{
        deposits: number;
        withdrawals: number;
        net: number;
    }>;
    private toResponse;
}
