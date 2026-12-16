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
import { HouseholdItem } from './household-item.entity.js';

export type HouseholdLogCategory =
  | 'food_purchase'
  | 'meal'
  | 'cooking_cost'
  | 'household_goods'
  | 'water_usage'
  | 'electricity_usage'
  | 'cooking_gas';

export const HOUSEHOLD_LOG_CATEGORIES: HouseholdLogCategory[] = [
  'food_purchase',
  'meal',
  'cooking_cost',
  'household_goods',
  'water_usage',
  'electricity_usage',
  'cooking_gas',
];

@Entity('household_logs')
@Index(['userId', 'date'])
export class HouseholdLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  category: HouseholdLogCategory;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  quantity: number | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unit: string | null;

  /** Cost in Tanzanian shillings (0 for non-monetary logs like meals). */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  cost: number;

  /** Optional calorie estimate when logging a meal. */
  @Column({ type: 'int', nullable: true })
  calories: number | null;

  @Column({ type: 'uuid', nullable: true })
  itemId: string | null;

  @ManyToOne(() => HouseholdItem, (item) => item.logs, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'itemId' })
  item?: HouseholdItem | null;

  /** Optional link to the corresponding FinanceRecord. */
  @Column({ type: 'uuid', nullable: true })
  financeTransactionId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
