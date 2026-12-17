/** YYYY-MM-DD in the user's own time zone (toISOString would give the UTC day). */
export function localDay(offsetDays = 0, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offsetDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Monday of the current week. */
export const weekStart = () => localDay(-((new Date().getDay() + 6) % 7));

// Tanzanian shilling. Cents are shown only when an amount actually has them.
const amount = new Intl.NumberFormat('en-TZ', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const money = (value: number | null | undefined) =>
  value === null || value === undefined
    ? '—'
    : `${value < 0 ? '−' : ''}TSh\u00a0${amount.format(Math.abs(value))}`;

export const tone = (value: number | null | undefined) =>
  !value ? '' : value > 0 ? 'text-primary' : 'text-primary-deep';

export const MOODS: Record<number, string> = {
  1: 'Terrible',
  2: 'Bad',
  3: 'Neutral',
  4: 'Good',
  5: 'Great',
};

/** The API's own message when it sent one. */
export function errorText(error: unknown, fallback: string): string {
  const message = (error as { error?: { message?: string | string[] } })?.error?.message;
  return Array.isArray(message) ? message.join(' ') : (message ?? fallback);
}
