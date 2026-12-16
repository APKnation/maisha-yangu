import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Client } from './client.entity.js';
import type { BusinessActivity } from './business-activity.entity.js';

export type ProjectStatus = 'planned' | 'ongoing' | 'completed' | 'on_hold';

export const PROJECT_STATUSES: ProjectStatus[] = [
  'planned',
  'ongoing',
  'completed',
  'on_hold',
];

@Entity('business_projects')
@Index(['userId', 'status'])
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 20, default: 'ongoing' })
  status: ProjectStatus;

  @Column({ type: 'varchar', length: 10, nullable: true })
  startDate: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  deadline: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  budget: number;

  @Column({ type: 'uuid', nullable: true })
  clientId: string | null;

  @ManyToOne(() => Client, (client) => client.projects, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'clientId' })
  client?: Client | null;

  @OneToMany('BusinessActivity', 'project')
  activities?: BusinessActivity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
