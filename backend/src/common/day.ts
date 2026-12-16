import { applyDecorators } from '@nestjs/common';
import { IsDateString, Matches } from 'class-validator';

/** A real calendar day written exactly as YYYY-MM-DD. */
export const IsDay = () => {
  const message = 'Date must be a valid date in YYYY-MM-DD format.';
  return applyDecorators(
    IsDateString({ strict: true }, { message }),
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message }),
  );
};

export const money = (value: number) => Math.round(value * 100) / 100;

/** Largest value the `decimal(12,2)` money columns can store. */
export const MAX_AMOUNT = 9_999_999_999.99;
