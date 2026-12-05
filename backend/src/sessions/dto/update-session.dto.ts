import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsEnum,
  IsOptional,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import type { GameType } from '../session.entity.js';

export class UpdateSessionDto {
  @IsOptional()
  @IsDateString(
    {},
    { message: 'Date must be a valid date in YYYY-MM-DD format.' },
  )
  date?: string;

  @IsOptional()
  @IsEnum(['cash', 'tournament'], {
    message: 'gameType must be "cash" or "tournament".',
  })
  gameType?: GameType;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Stakes are required.' })
  @MaxLength(50, { message: 'Stakes must be at most 50 characters.' })
  stakes?: string;

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Buy-in must be a valid number with up to 2 decimals.' },
  )
  @Min(0, { message: 'Buy-in cannot be negative.' })
  buyIn?: number;

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Cash-out must be a valid number with up to 2 decimals.' },
  )
  @Min(0, { message: 'Cash-out cannot be negative.' })
  cashOut?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Duration cannot be negative.' })
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'Location must be at most 200 characters.' })
  location?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Notes must be at most 1000 characters.' })
  notes?: string | null;
}
