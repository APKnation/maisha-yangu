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
import { Client } from './client.entity.js';
import { Project } from './project.entity.js';

export type BusinessActivityType =
  | 'task'
  | 'sale'
  | 'purchase'
  | 'payment_received'
  | 'work_log';

export const BUSINESS_ACTIVITY_TYPES: BusinessActivityType[] = [
  'task',
  'sale',
  'purchase',
  'payment_received',
  'work_log',
];

export type ActivityStatus = 'pending' | 'completed';

export const ACTIVITY_STATUSES: ActivityStatus[] = ['pending', 'completed'];

@Entity('business_activities')
@Index(['userId', 'date'])
export class BusinessActivity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  type: BusinessActivityType;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 20, default: 'completed' })
  status: ActivityStatus;

  /** Amount in Tanzanian shillings for sales, purchases, or payments received. */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  amount: number;

  /** Time spent working in minutes. */
  @Column({ type: 'int', default: 0 })
  durationMinutes: number;

  @Column({ type: 'uuid', nullable: true })
  projectId: string | null;

  @ManyToOne(() => Project, (project) => project.activities, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'projectId' })
  project?: Project | null;

  @Column({ type: 'uuid', nullable: true })
  clientId: string | null;

  @ManyToOne(() => Client, (client) => client.activities, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'clientId' })
  client?: Client | null;

  @Column({ type: 'uuid', nullable: true })
  financeTransactionId: string | null;

  @Column({ type: 'uuid', nullable: true })
  timeLogId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
