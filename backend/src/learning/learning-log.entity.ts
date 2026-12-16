import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type LearningCategory =
  | 'book'
  | 'course'
  | 'study_session'
  | 'lesson'
  | 'skill'
  | 'exam_assignment';

export const LEARNING_CATEGORIES: LearningCategory[] = [
  'book',
  'course',
  'study_session',
  'lesson',
  'skill',
  'exam_assignment',
];

export type LearningStatus = 'planned' | 'in_progress' | 'completed';

export const LEARNING_STATUSES: LearningStatus[] = [
  'planned',
  'in_progress',
  'completed',
];

@Entity('learning_logs')
@Index(['userId', 'date'])
export class LearningLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  category: LearningCategory;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  providerOrAuthor: string | null;

  @Column({ type: 'varchar', length: 20, default: 'in_progress' })
  status: LearningStatus;

  /** Study time in minutes. */
  @Column({ type: 'int', default: 0 })
  durationMinutes: number;

  @Column({ type: 'int', default: 0 })
  progressPercent: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  score: number | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  dueDate: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  skillName: string | null;

  /** Optional link to an educational goal in the goals service. */
  @Column({ type: 'uuid', nullable: true })
  goalId: string | null;

  /** Optional link to a TimeEntry in the time service. */
  @Column({ type: 'uuid', nullable: true })
  timeLogId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
