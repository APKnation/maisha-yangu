import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  HOUSEHOLD_ITEM_CATEGORIES,
  type HouseholdItemCategory,
} from '../household-item.entity.js';

export class CreateHouseholdItemDto {
  @IsString()
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsIn(HOUSEHOLD_ITEM_CATEGORIES)
  category?: HouseholdItemCategory;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1_000_000)
  quantity: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1_000_000)
  minThreshold?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null;
}

export class UpdateHouseholdItemDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsIn(HOUSEHOLD_ITEM_CATEGORIES)
  category?: HouseholdItemCategory;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1_000_000)
  quantity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1_000_000)
  minThreshold?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null;
}
