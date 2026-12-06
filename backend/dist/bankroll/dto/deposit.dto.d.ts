import type { TransactionCategory } from '../transaction.entity.js';
export declare class DepositDto {
    date: string;
    amount: number;
    category?: TransactionCategory | null;
    method?: string | null;
    notes?: string | null;
}
