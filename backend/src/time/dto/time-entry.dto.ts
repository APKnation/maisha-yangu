import { IsDay } from '../../common/day.js';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { TIME_CATEGORIES, type TimeCategory } from '../time-entry.entity.js';

export class CreateTimeEntryDto {
  @IsDay()
  date: string;

  @IsIn(TIME_CATEGORIES)
  category: TimeCategory;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'startTime must be HH:MM.' })
  startTime?: string | null;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'endTime must be HH:MM.' })
  endTime?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  durationMinutes?: number;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  linkedModule?: string | null;

  @IsOptional()
  @IsUUID()
  linkedEntityId?: string | null;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class UpdateTimeEntryDto {
  @IsOptional()
  @IsDay()
  date?: string;

  @IsOptional()
  @IsIn(TIME_CATEGORIES)
  category?: TimeCategory;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'startTime must be HH:MM.' })
  startTime?: string | null;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'endTime must be HH:MM.' })
  endTime?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  durationMinutes?: number;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
