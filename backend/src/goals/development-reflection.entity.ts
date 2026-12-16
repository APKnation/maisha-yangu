import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Goal } from './goal.entity.js';

export type ReflectionType = 'achievement' | 'challenge' | 'lesson_learned';

export const REFLECTION_TYPES: ReflectionType[] = [
  'achievement',
  'challenge',
  'lesson_learned',
];

@Entity('development_reflections')
@Index(['userId', 'date'])
export class DevelopmentReflection {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 25 })
  type: ReflectionType;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 2000, nullable: true })
  description: string | null;

  @Column({ type: 'uuid', nullable: true })
  goalId: string | null;

  @ManyToOne(() => Goal, (goal) => goal.reflections, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'goalId' })
  goal?: Goal | null;

  /** Optional link to daily Daybook entry. */
  @Column({ type: 'uuid', nullable: true })
  daybookEntryId: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
