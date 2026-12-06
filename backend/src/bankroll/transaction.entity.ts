import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';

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
export class BankrollTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'varchar', length: 20 })
  type: TransactionType;

  /** Category for withdrawals: purchase, service, cash_out, other */
  @Column({ type: 'varchar', length: 20, nullable: true })
  category: TransactionCategory | null;

  /** Amount in dollars (positive). */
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
