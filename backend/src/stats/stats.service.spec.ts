import { of } from 'rxjs';
import type { ClientProxy } from '@nestjs/microservices';
import { StatsService } from './stats.service.js';

const clientReturning = (value: unknown) =>
  ({ send: vi.fn(() => of(value)) }) as unknown as ClientProxy;

describe('StatsService', () => {
  const day = {
    sessions: 2,
    buyIn: 150,
    closedBuyIn: 100,
    cashOut: 130,
    profit: 30,
    durationMinutes: 90,
  };
  const service = new StatsService(
    clientReturning({ ...day, byDate: [{ date: '2026-01-05', ...day }] }),
    clientReturning({ deposits: 200, withdrawals: 50, net: 150 }),
    clientReturning([
      { date: '2026-01-05', mood: 4, moodLabel: 'Good' },
      { date: '2025-12-01', mood: 1, moodLabel: 'Terrible' },
    ]),
  );

  it('combines the three services into a daily summary', async () => {
    await expect(
      service.getDailySummary('u', '2026-01-05'),
    ).resolves.toMatchObject({
      sessions: 2,
      profit: 30,
      netBankroll: 150,
      mood: 4,
    });
  });

  it('computes ROI from finished sessions and ignores out-of-range moods', async () => {
    const range = await service.getRangeSummary(
      'u',
      '2026-01-01',
      '2026-01-31',
    );
    expect(range.roi).toBe(30);
    expect(range.durationHours).toBe(1.5);
    expect(range.moodPerformance).toEqual([
      { mood: 4, label: 'Good', days: 1, sessions: 2, profit: 30 },
    ]);
  });
});
