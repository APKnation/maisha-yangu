import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import type { DevelopmentReflection } from './development-reflection.entity.js';

export type GoalTimeframe = 'daily' | 'weekly' | 'monthly' | 'yearly';

export const GOAL_TIMEFRAMES: GoalTimeframe[] = [
  'daily',
  'weekly',
  'monthly',
  'yearly',
];

export type GoalDomain =
  | 'financial'
  | 'health'
  | 'educational'
  | 'career'
  | 'personal'
  | 'social';

export const GOAL_DOMAINS: GoalDomain[] = [
  'financial',
  'health',
  'educational',
  'career',
  'personal',
  'social',
];

export type GoalStatus = 'active' | 'achieved' | 'paused' | 'abandoned';

export const GOAL_STATUSES: GoalStatus[] = [
  'active',
  'achieved',
  'paused',
  'abandoned',
];

@Entity('goals')
@Index(['userId', 'status'])
export class Goal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 20 })
  timeframe: GoalTimeframe;

  @Column({ type: 'varchar', length: 20 })
  domain: GoalDomain;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  targetValue: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  currentValue: number;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unit: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  startDate: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  targetDate: string | null;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: GoalStatus;

  @OneToMany('DevelopmentReflection', 'goal')
  reflections?: DevelopmentReflection[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
