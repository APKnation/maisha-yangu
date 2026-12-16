import { IsDay, MAX_AMOUNT } from '../../common/day.js';
import {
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
  GOAL_DOMAINS,
  GOAL_STATUSES,
  GOAL_TIMEFRAMES,
  type GoalDomain,
  type GoalStatus,
  type GoalTimeframe,
} from '../goal.entity.js';
import {
  REFLECTION_TYPES,
  type ReflectionType,
} from '../development-reflection.entity.js';

export class CreateGoalDto {
  @IsIn(GOAL_TIMEFRAMES)
  timeframe: GoalTimeframe;

  @IsIn(GOAL_DOMAINS)
  domain: GoalDomain;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  targetValue?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  currentValue?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;

  @IsOptional()
  @IsDay()
  startDate?: string | null;

  @IsOptional()
  @IsDay()
  targetDate?: string | null;

  @IsOptional()
  @IsIn(GOAL_STATUSES)
  status?: GoalStatus;
}

export class UpdateGoalDto {
  @IsOptional()
  @IsIn(GOAL_TIMEFRAMES)
  timeframe?: GoalTimeframe;

  @IsOptional()
  @IsIn(GOAL_DOMAINS)
  domain?: GoalDomain;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  targetValue?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  currentValue?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;

  @IsOptional()
  @IsDay()
  startDate?: string | null;

  @IsOptional()
  @IsDay()
  targetDate?: string | null;

  @IsOptional()
  @IsIn(GOAL_STATUSES)
  status?: GoalStatus;
}

export class CreateReflectionDto {
  @IsDay()
  date: string;

  @IsIn(REFLECTION_TYPES)
  type: ReflectionType;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsUUID()
  daybookEntryId?: string | null;
}
