export declare class TransactionResponseDto {
    id: string;
    userId: string;
    type: 'deposit' | 'withdrawal';
    amount: number;
    date: string;
    method: string | null;
    notes: string | null;
    createdAt: Date;
    constructor(partial: Partial<TransactionResponseDto>);
}
