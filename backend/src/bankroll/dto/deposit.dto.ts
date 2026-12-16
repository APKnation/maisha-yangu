import { IsDay, MAX_AMOUNT } from '../../common/day.js';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
  MaxLength,
  IsIn,
} from 'class-validator';
import type { TransactionCategory } from '../transaction.entity.js';

export class DepositDto {
  @IsDay()
  date: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Amount must be a valid number with up to 2 decimals.' },
  )
  @Min(0.01, { message: 'Amount must be greater than 0.' })
  @Max(MAX_AMOUNT, { message: 'Amount is too large.' })
  amount: number;

  @IsOptional()
  @IsIn(['deposit'], { message: "Category for deposit must be 'deposit'." })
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
