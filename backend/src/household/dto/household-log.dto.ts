import { IsDay, MAX_AMOUNT } from '../../common/day.js';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  HOUSEHOLD_LOG_CATEGORIES,
  type HouseholdLogCategory,
} from '../household-log.entity.js';

export class CreateHouseholdLogDto {
  @IsDay()
  date: string;

  @IsIn(HOUSEHOLD_LOG_CATEGORIES)
  category: HouseholdLogCategory;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1_000_000)
  quantity?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  cost?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(20_000)
  calories?: number | null;

  @IsOptional()
  @IsUUID()
  itemId?: string | null;

  @IsOptional()
  @IsBoolean()
  recordExpense?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class UpdateHouseholdLogDto {
  @IsOptional()
  @IsDay()
  date?: string;

  @IsOptional()
  @IsIn(HOUSEHOLD_LOG_CATEGORIES)
  category?: HouseholdLogCategory;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1_000_000)
  quantity?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  cost?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(20_000)
  calories?: number | null;

  @IsOptional()
  @IsUUID()
  itemId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
