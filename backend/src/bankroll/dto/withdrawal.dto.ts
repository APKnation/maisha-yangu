import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
  IsNumber,
  Min,
  MaxLength,
  IsIn,
} from 'class-validator';
import type { TransactionCategory } from '../transaction.entity.js';

export class WithdrawalDto {
  @IsDateString(
    {},
    { message: 'Date must be a valid date in YYYY-MM-DD format.' },
  )
  date: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Amount must be a valid number with up to 2 decimals.' },
  )
  @Min(0.01, { message: 'Amount must be greater than 0.' })
  amount: number;

  @IsOptional()
  @IsIn(['purchase', 'service', 'cash_out', 'other'], {
    message: "Category must be 'purchase', 'service', 'cash_out', or 'other'.",
  })
  category?: TransactionCategory | null;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Method must be at most 50 characters.' })
  method?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Notes must be at most 1000 characters.' })
  notes?: string | null;
}
