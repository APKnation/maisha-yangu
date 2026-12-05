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

@Entity('bankroll_transactions')
export class BankrollTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.transactions)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'varchar', length: 20 })
  type: TransactionType;

  /** Amount in dollars (positive). */
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  /** Transaction date in YYYY-MM-DD format (local date). */
  @Column()
  date: string;

  /** Payment method, e.g. "cash", "card", "app". */
  @Column({ type: 'varchar', length: 50, nullable: true })
  method: string | null;

  /** Free-form notes. */
  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
