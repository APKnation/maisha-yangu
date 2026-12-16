import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type HealthCategory =
  | 'exercise'
  | 'sleep'
  | 'water_intake'
  | 'weight'
  | 'hospital_appointment'
  | 'medication'
  | 'body_condition';

export const HEALTH_CATEGORIES: HealthCategory[] = [
  'exercise',
  'sleep',
  'water_intake',
  'weight',
  'hospital_appointment',
  'medication',
  'body_condition',
];

export type BodyCondition = 'great' | 'good' | 'fair' | 'poor' | 'sick';

export const BODY_CONDITIONS: BodyCondition[] = [
  'great',
  'good',
  'fair',
  'poor',
  'sick',
];

@Entity('health_logs')
@Index(['userId', 'date'])
export class HealthLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  category: HealthCategory;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  /** Numeric measurement: minutes, hours, liters, kg, etc. */
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  value: number | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unit: string | null;

  /** HH:MM format for sleep start. */
  @Column({ type: 'varchar', length: 5, nullable: true })
  sleepTime: string | null;

  /** HH:MM format for wake-up time. */
  @Column({ type: 'varchar', length: 5, nullable: true })
  wakeTime: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  bodyCondition: BodyCondition | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  doctorOrFacility: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  dosage: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  cost: number;

  @Column({ type: 'uuid', nullable: true })
  financeTransactionId: string | null;

  /** Optional link to daily Daybook entry (mood correlation). */
  @Column({ type: 'uuid', nullable: true })
  daybookEntryId: string | null;

  /** Optional link to a health goal in the goals service. */
  @Column({ type: 'uuid', nullable: true })
  goalId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
