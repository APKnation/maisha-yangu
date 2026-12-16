import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type TransportCategory =
  | 'fare'
  | 'fuel'
  | 'parking'
  | 'trip'
  | 'distance'
  | 'vehicle_maintenance';

export const TRANSPORT_CATEGORIES: TransportCategory[] = [
  'fare',
  'fuel',
  'parking',
  'trip',
  'distance',
  'vehicle_maintenance',
];

export type VehicleType =
  | 'car'
  | 'motorcycle'
  | 'bus'
  | 'boda'
  | 'bicycle'
  | 'walk'
  | 'other';

export const VEHICLE_TYPES: VehicleType[] = [
  'car',
  'motorcycle',
  'bus',
  'boda',
  'bicycle',
  'walk',
  'other',
];

@Entity('transport_logs')
@Index(['userId', 'date'])
export class TransportLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  category: TransportCategory;

  @Column({ type: 'varchar', length: 20, default: 'other' })
  vehicleType: VehicleType;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  origin: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  destination: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  distanceKm: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  fuelLiters: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  cost: number;

  /** Optional link to a vehicle in the assets service. */
  @Column({ type: 'uuid', nullable: true })
  assetId: string | null;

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
