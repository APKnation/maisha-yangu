import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type TimeCategory =
  | 'wake_up'
  | 'work'
  | 'rest'
  | 'activity'
  | 'social_media'
  | 'schedule'
  | 'daily_goal';

export const TIME_CATEGORIES: TimeCategory[] = [
  'wake_up',
  'work',
  'rest',
  'activity',
  'social_media',
  'schedule',
  'daily_goal',
];

@Entity('time_entries')
@Index(['userId', 'date'])
export class TimeEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  category: TimeCategory;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  /** HH:MM format. */
  @Column({ type: 'varchar', length: 5, nullable: true })
  startTime: string | null;

  /** HH:MM format. */
  @Column({ type: 'varchar', length: 5, nullable: true })
  endTime: string | null;

  @Column({ type: 'int', default: 0 })
  durationMinutes: number;

  @Column({ type: 'boolean', default: false })
  completed: boolean;

  /** Optional link to another module (e.g. business, learning, health, sessions). */
  @Column({ type: 'varchar', length: 40, nullable: true })
  linkedModule: string | null;

  @Column({ type: 'uuid', nullable: true })
  linkedEntityId: string | null;

  /** Optional link to a goal in the goals service. */
  @Column({ type: 'uuid', nullable: true })
  goalId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
