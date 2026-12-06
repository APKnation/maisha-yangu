export type TransactionCategory = 'deposit' | 'purchase' | 'service' | 'cash_out' | 'other';
export declare class TransactionResponseDto {
    id: string;
    userId: string;
    type: 'deposit' | 'withdrawal';
    category: TransactionCategory | null;
    amount: number;
    date: string;
    method: string | null;
    notes: string | null;
    createdAt: Date;
    constructor(partial: Partial<TransactionResponseDto>);
}
