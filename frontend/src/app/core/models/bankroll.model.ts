export type TxType = 'deposit' | 'withdrawal';

export type TransactionCategory = 'deposit' | 'purchase' | 'service' | 'cash_out' | 'other';

export const TRANSACTION_CATEGORIES: Record<TransactionCategory, string> = {
  deposit: 'Deposit',
  purchase: 'Purchase',
  service: 'Service',
  cash_out: 'Cash out',
  other: 'Other',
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
  sessionProfit: number;
}

export interface BalanceResponse {
  balance: number;
  cashFlow: number;
  sessionProfit: number;
}
