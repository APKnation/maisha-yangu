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
  FINANCE_RECORD_STATUSES,
  FINANCE_RECORD_TYPES,
} from '../finance-record.entity.js';
import type {
  FinanceRecordStatus,
  FinanceRecordType,
} from '../finance-record.entity.js';

export class CreateFinanceRecordDto {
  @IsDay()
  date: string;

  @IsIn(FINANCE_RECORD_TYPES)
  type: FinanceRecordType;

  @IsOptional()
  @IsIn(FINANCE_RECORD_STATUSES)
  status?: FinanceRecordStatus;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(MAX_AMOUNT)
  amount: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  category?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  method?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  counterparty?: string | null;

  @IsOptional()
  @IsDay()
  dueDate?: string | null;

  @IsOptional()
  @IsUUID()
  bankrollTransactionId?: string | null;

  @IsOptional()
  @IsUUID()
  goalId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  linkedModule?: string | null;

  @IsOptional()
  @IsUUID()
  linkedEntityId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
