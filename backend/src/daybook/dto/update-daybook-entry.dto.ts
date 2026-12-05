import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import type { MoodRating } from '../daybook-entry.entity.js';

export class UpdateDaybookEntryDto {
  @IsOptional()
  @IsDateString(
    {},
    { message: 'Date must be a valid date in YYYY-MM-DD format.' },
  )
  date?: string;

  @IsOptional()
  @IsEnum([1, 2, 3, 4, 5], {
    message: 'Mood must be an integer between 1 and 5.',
  })
  mood?: MoodRating;

  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: 'Notes must be at most 2000 characters.' })
  notes?: string | null;
}
