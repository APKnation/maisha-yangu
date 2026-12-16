import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type GameType = 'cash' | 'tournament';

@Entity('poker_sessions')
@Index(['userId', 'date'])
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Keep `uuid`: the column predates the service split, and changing its type
  // would make schema sync drop it.
  @Column({ type: 'uuid' })
  userId: string;

  /** Session date in YYYY-MM-DD format (local date). */
  @Column()
  date: string;

  @Column({ type: 'varchar', length: 20 })
  gameType: GameType;

  /** Stakes played, e.g. "1,000/2,000" or "50,000 MTT". */
  @Column()
  stakes: string;

  /** Buy-in in Tanzanian shillings. */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  buyIn: number;

  /** Cash-out in Tanzanian shillings. Null while the session is still open. */
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  cashOut: number | null;

  /** Duration of the session in minutes. */
  @Column({ type: 'int', default: 0 })
  durationMinutes: number;

  /** Where the session was played, e.g. "Casino X" or "Home". */
  @Column({ type: 'varchar', nullable: true })
  location: string | null;

  /** Free-form notes about the session. */
  @Column({ type: 'varchar', length: 1000, nullable: true })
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
