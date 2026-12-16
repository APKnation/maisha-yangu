import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import type { HouseholdLog } from './household-log.entity.js';

export type HouseholdItemCategory =
  | 'food'
  | 'cleaning'
  | 'toiletries'
  | 'cooking_gas'
  | 'utilities'
  | 'other';

export const HOUSEHOLD_ITEM_CATEGORIES: HouseholdItemCategory[] = [
  'food',
  'cleaning',
  'toiletries',
  'cooking_gas',
  'utilities',
  'other',
];

export type StockStatus = 'in_stock' | 'low' | 'out_of_stock';

@Entity('household_items')
@Index(['userId', 'status'])
export class HouseholdItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 30, default: 'food' })
  category: HouseholdItemCategory;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantity: number;

  @Column({ type: 'varchar', length: 30, default: 'pieces' })
  unit: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1 })
  minThreshold: number;

  @Column({ type: 'varchar', length: 20, default: 'in_stock' })
  status: StockStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes: string | null;

  @OneToMany('HouseholdLog', 'item')
  logs?: HouseholdLog[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
