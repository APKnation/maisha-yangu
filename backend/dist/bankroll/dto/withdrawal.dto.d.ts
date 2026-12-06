import type { TransactionCategory } from '../transaction.entity.js';
export declare class WithdrawalDto {
    date: string;
    amount: number;
    category?: TransactionCategory | null;
    method?: string | null;
    notes?: string | null;
}
