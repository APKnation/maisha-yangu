import { IsIn, IsOptional } from 'class-validator';
import { IsDay } from '../common/day.js';

export class DateRangeQuery {
  @IsOptional()
  @IsDay()
  startDate?: string;

  @IsOptional()
  @IsDay()
  endDate?: string;
}

export class SessionQuery extends DateRangeQuery {
  @IsOptional()
  @IsIn(['cash', 'tournament'])
  gameType?: 'cash' | 'tournament';
}

export class TransactionQuery extends DateRangeQuery {
  @IsOptional()
  @IsIn(['deposit', 'withdrawal'])
  type?: 'deposit' | 'withdrawal';

  @IsOptional()
  @IsIn(['deposit', 'purchase', 'service', 'cash_out', 'other'])
  category?: 'deposit' | 'purchase' | 'service' | 'cash_out' | 'other';
}

export class DayQuery {
  @IsDay()
  date: string;
}

export class RequiredRangeQuery {
  @IsDay()
  startDate: string;

  @IsDay()
  endDate: string;
}

export class WeekQuery {
  @IsDay()
  startDate: string;
}
