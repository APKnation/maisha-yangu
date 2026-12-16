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
import { Asset } from './asset.entity.js';

export type MaintenanceStatus = 'scheduled' | 'completed';

export const MAINTENANCE_STATUSES: MaintenanceStatus[] = [
  'scheduled',
  'completed',
];

@Entity('asset_maintenance')
@Index(['userId', 'date'])
export class AssetMaintenance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  assetId: string;

  @ManyToOne(() => Asset, (asset) => asset.maintenanceLogs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'assetId' })
  asset?: Asset;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 250 })
  description: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  cost: number;

  @Column({ type: 'varchar', length: 20, default: 'completed' })
  status: MaintenanceStatus;

  @Column({ type: 'uuid', nullable: true })
  financeTransactionId: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
