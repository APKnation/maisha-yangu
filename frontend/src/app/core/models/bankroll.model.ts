export type TxType = 'deposit' | 'withdrawal';

export type TransactionCategory = 'deposit' | 'purchase' | 'service' | 'cash_out' | 'other';

export const TRANSACTION_CATEGORIES: Record<string, { label: string; color: string }> = {
  deposit: { label: 'Deposit', color: 'bg-poker-light text-poker-dark' },
  purchase: { label: 'Purchase', color: 'bg-poker-medium text-white' },
  service: { label: 'Service', color: 'bg-poker-main text-white' },
  cash_out: { label: 'Cash Out', color: 'bg-poker-dark text-white' },
  other: { label: 'Other', color: 'bg-gray-200 text-gray-700' },
};

export interface BankrollTransaction {
  id: string;
  userId: string;
  type: TxType;
  category: TransactionCategory | null;
  amount: number;
  date: string; // YYYY-MM-DD
  method: string | null;
  notes: string | null;
  createdAt: string;
}

export interface DepositDto {
  date: string;
  amount: number;
  method?: string | null;
  notes?: string | null;
}

export interface WithdrawalDto {
  date: string;
  amount: number;
  category?: TransactionCategory | null;
  method?: string | null;
  notes?: string | null;
}

export interface BankrollTotals {
  deposits: number;
  withdrawals: number;
  net: number;
}

export interface BalanceResponse {
  balance: number;
}
