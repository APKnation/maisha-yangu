export type TxType = 'deposit' | 'withdrawal';

export interface BankrollTransaction {
  id: string;
  userId: string;
  type: TxType;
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
