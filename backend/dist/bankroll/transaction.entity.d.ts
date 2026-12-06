import { User } from '../users/user.entity.js';
export type TransactionType = 'deposit' | 'withdrawal';
export type TransactionCategory = 'deposit' | 'purchase' | 'service' | 'cash_out' | 'other';
export declare const TRANSACTION_CATEGORIES: TransactionCategory[];
export declare class BankrollTransaction {
    id: string;
    userId: string;
    user: User;
    type: TransactionType;
    category: TransactionCategory | null;
    amount: number;
    date: string;
    method: string | null;
    notes: string | null;
    createdAt: Date;
}
