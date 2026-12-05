import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';

export type GameType = 'cash' | 'tournament';

@Entity('poker_sessions')
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.sessions)
  @JoinColumn({ name: 'userId' })
  user: User;

  /** Session date in YYYY-MM-DD format (local date). */
  @Column()
  date: string;

  @Column({ type: 'enum', enum: ['cash', 'tournament'] })
  gameType: GameType;

  /** Stakes played, e.g. "$1/$2" or "$50 MTT". */
  @Column()
  stakes: string;

  /** Buy-in amount in dollars. */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  buyIn: number;

  /** Cash-out amount in dollars. Null while the session is still open. */
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  cashOut: number | null;

  /** Duration of the session in minutes. */
  @Column({ type: 'int', default: 0 })
  durationMinutes: number;

  /** Where the session was played, e.g. "Casino X" or "Home". */
  @Column({ nullable: true })
  location: string | null;

  /** Free-form notes about the session. */
  @Column({ nullable: true, length: 1000 })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  /** Profit/loss for the session (cashOut - buyIn). Null while open. */
  get profit(): number | null {
    if (this.cashOut === null) return null;
    return this.cashOut - this.buyIn;
  }
}
