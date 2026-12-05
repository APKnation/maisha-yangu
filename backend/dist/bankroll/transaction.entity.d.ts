import { User } from '../users/user.entity.js';
export type TransactionType = 'deposit' | 'withdrawal';
export declare class BankrollTransaction {
    id: string;
    userId: string;
    user: User;
    type: TransactionType;
    amount: number;
    date: string;
    method: string | null;
    notes: string | null;
    createdAt: Date;
}
