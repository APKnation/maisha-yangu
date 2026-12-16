import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type FinanceRecordType =
  | 'purchase'
  | 'expense'
  | 'savings'
  | 'income'
  | 'debt'
  | 'loan'
  | 'bill'
  | 'transfer';

export const FINANCE_RECORD_TYPES: FinanceRecordType[] = [
  'purchase',
  'expense',
  'savings',
  'income',
  'debt',
  'loan',
  'bill',
  'transfer',
];

export type FinanceRecordStatus =
  | 'pending'
  | 'completed'
  | 'overdue'
  | 'cancelled';

export const FINANCE_RECORD_STATUSES: FinanceRecordStatus[] = [
  'pending',
  'completed',
  'overdue',
  'cancelled',
];

@Entity('finance_records')
@Index(['userId', 'date'])
export class FinanceRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  /** Transaction date in YYYY-MM-DD format. */
  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  type: FinanceRecordType;

  @Column({ type: 'varchar', length: 20, default: 'completed' })
  status: FinanceRecordStatus;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  /** Amount in Tanzanian shillings (positive). */
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 80, nullable: true })
  category: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  method: string | null;

  /** Merchant, lender, borrower, or transfer recipient. */
  @Column({ type: 'varchar', length: 120, nullable: true })
  counterparty: string | null;

  /** Optional due date in YYYY-MM-DD format for bills, debts, and loans. */
  @Column({ type: 'varchar', length: 10, nullable: true })
  dueDate: string | null;

  /** Optional link to a poker bankroll transaction. */
  @Column({ type: 'uuid', nullable: true })
  bankrollTransactionId: string | null;

  /** Optional link to a financial goal in the goals service. */
  @Column({ type: 'uuid', nullable: true })
  goalId: string | null;

  /** Source module when auto-recorded from another domain (e.g. household, transport). */
  @Column({ type: 'varchar', length: 40, nullable: true })
  linkedModule: string | null;

  @Column({ type: 'uuid', nullable: true })
  linkedEntityId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
