import { IsDay } from '../../common/day.js';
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
  LEARNING_CATEGORIES,
  LEARNING_STATUSES,
  type LearningCategory,
  type LearningStatus,
} from '../learning-log.entity.js';

export class CreateLearningLogDto {
  @IsDay()
  date: string;

  @IsIn(LEARNING_CATEGORIES)
  category: LearningCategory;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  providerOrAuthor?: string | null;

  @IsOptional()
  @IsIn(LEARNING_STATUSES)
  status?: LearningStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  durationMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  progressPercent?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  score?: number | null;

  @IsOptional()
  @IsDay()
  dueDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  skillName?: string | null;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsBoolean()
  recordTime?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class UpdateLearningLogDto {
  @IsOptional()
  @IsDay()
  date?: string;

  @IsOptional()
  @IsIn(LEARNING_CATEGORIES)
  category?: LearningCategory;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  providerOrAuthor?: string | null;

  @IsOptional()
  @IsIn(LEARNING_STATUSES)
  status?: LearningStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  durationMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  progressPercent?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  score?: number | null;

  @IsOptional()
  @IsDay()
  dueDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  skillName?: string | null;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
