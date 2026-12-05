import {
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type MoodRating = 1 | 2 | 3 | 4 | 5;

export const MOOD_LABELS: Record<MoodRating, string> = {
  1: 'Terrible',
  2: 'Bad',
  3: 'Neutral',
  4: 'Good',
  5: 'Great',
};

@Entity('daybook_entries')
@Index('IDX_DAYBOOK_USER_DATE_UNIQUE', ['userId', 'date'], { unique: true })
export class DaybookEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  /** Journal date in YYYY-MM-DD format (local date). One entry per user per day. */
  @Column()
  date: string;

  /** Mood rating from 1 (terrible) to 5 (great). */
  @Column({ type: 'int' })
  mood: MoodRating;

  /** Free-form journal notes. */
  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get moodLabel(): string {
    return MOOD_LABELS[this.mood];
  }
}
