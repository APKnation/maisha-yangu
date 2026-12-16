import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export type TransactionType = 'deposit' | 'withdrawal';

export type TransactionCategory = 'deposit' | 'purchase' | 'service' | 'cash_out' | 'other';

export const TRANSACTION_CATEGORIES: TransactionCategory[] = [
  'deposit',
  'purchase',
  'service',
  'cash_out',
  'other',
];

@Entity('bankroll_transactions')
@Index(['userId', 'date'])
export class BankrollTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Keep `uuid`: the column predates the service split, and changing its type
  // would make schema sync drop it.
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 20 })
  type: TransactionType;

  /** Category for withdrawals: purchase, service, cash_out, other */
  @Column({ type: 'varchar', length: 20, nullable: true })
  category: TransactionCategory | null;

  /** Amount in Tanzanian shillings (positive). */
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  /** Transaction date in YYYY-MM-DD format (local date). */
  @Column()
  date: string;

  /** Payment method, e.g. "cash", "card", "app". */
  @Column({ type: 'varchar', length: 50, nullable: true })
  method: string | null;

  /** Free-form notes, e.g. "Poker chips", "Coaching session", "Hotel". */
  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
