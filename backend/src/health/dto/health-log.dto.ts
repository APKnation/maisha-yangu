import { IsDay, MAX_AMOUNT } from '../../common/day.js';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  BODY_CONDITIONS,
  HEALTH_CATEGORIES,
  type BodyCondition,
  type HealthCategory,
} from '../health-log.entity.js';

export class CreateHealthLogDto {
  @IsDay()
  date: string;

  @IsIn(HEALTH_CATEGORIES)
  category: HealthCategory;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100_000)
  value?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'sleepTime must be HH:MM.' })
  sleepTime?: string | null;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'wakeTime must be HH:MM.' })
  wakeTime?: string | null;

  @IsOptional()
  @IsIn(BODY_CONDITIONS)
  bodyCondition?: BodyCondition | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  doctorOrFacility?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  dosage?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  cost?: number;

  @IsOptional()
  @IsBoolean()
  recordExpense?: boolean;

  @IsOptional()
  @IsUUID()
  daybookEntryId?: string | null;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class UpdateHealthLogDto {
  @IsOptional()
  @IsDay()
  date?: string;

  @IsOptional()
  @IsIn(HEALTH_CATEGORIES)
  category?: HealthCategory;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100_000)
  value?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'sleepTime must be HH:MM.' })
  sleepTime?: string | null;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'wakeTime must be HH:MM.' })
  wakeTime?: string | null;

  @IsOptional()
  @IsIn(BODY_CONDITIONS)
  bodyCondition?: BodyCondition | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  doctorOrFacility?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  dosage?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  cost?: number;

  @IsOptional()
  @IsUUID()
  daybookEntryId?: string | null;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
