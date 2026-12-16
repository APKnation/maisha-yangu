import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import type { AssetMaintenance } from './asset-maintenance.entity.js';

export type AssetCategory =
  | 'device_equipment'
  | 'phone_computer'
  | 'furniture'
  | 'land_house'
  | 'vehicle'
  | 'other';

export const ASSET_CATEGORIES: AssetCategory[] = [
  'device_equipment',
  'phone_computer',
  'furniture',
  'land_house',
  'vehicle',
  'other',
];

export type AssetStatus = 'active' | 'damaged' | 'in_repair' | 'disposed';

export const ASSET_STATUSES: AssetStatus[] = [
  'active',
  'damaged',
  'in_repair',
  'disposed',
];

@Entity('assets')
@Index(['userId', 'category'])
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 30 })
  category: AssetCategory;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: AssetStatus;

  @Column({ type: 'varchar', length: 10, nullable: true })
  purchaseDate: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  purchaseValue: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  currentValue: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  serialNumber: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  location: string | null;

  @Column({ type: 'uuid', nullable: true })
  financeTransactionId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @OneToMany('AssetMaintenance', 'asset')
  maintenanceLogs?: AssetMaintenance[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
