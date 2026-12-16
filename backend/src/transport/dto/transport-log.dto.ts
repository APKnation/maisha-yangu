import { IsDay, MAX_AMOUNT } from '../../common/day.js';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  TRANSPORT_CATEGORIES,
  VEHICLE_TYPES,
  type TransportCategory,
  type VehicleType,
} from '../transport-log.entity.js';

export class CreateTransportLogDto {
  @IsDay()
  date: string;

  @IsIn(TRANSPORT_CATEGORIES)
  category: TransportCategory;

  @IsOptional()
  @IsIn(VEHICLE_TYPES)
  vehicleType?: VehicleType;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  origin?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  destination?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100_000)
  distanceKm?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10_000)
  fuelLiters?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  cost?: number;

  @IsOptional()
  @IsUUID()
  assetId?: string | null;

  @IsOptional()
  @IsBoolean()
  recordExpense?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class UpdateTransportLogDto {
  @IsOptional()
  @IsDay()
  date?: string;

  @IsOptional()
  @IsIn(TRANSPORT_CATEGORIES)
  category?: TransportCategory;

  @IsOptional()
  @IsIn(VEHICLE_TYPES)
  vehicleType?: VehicleType;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  origin?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  destination?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100_000)
  distanceKm?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10_000)
  fuelLiters?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  cost?: number;

  @IsOptional()
  @IsUUID()
  assetId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
