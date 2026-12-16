import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { BusinessService } from './business.service.js';

describe('BusinessService', () => {
  it('computes profit & loss and syncs finance + time on activity creation', async () => {
    const clientRepo = { findOne: vi.fn(), find: vi.fn(), create: vi.fn(), save: vi.fn(), remove: vi.fn() };
    const projectRepo = {
      findOne: vi.fn(),
      find: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
      remove: vi.fn(),
      count: vi.fn().mockResolvedValue(2),
    };
    const activityRepo = {
      create: vi.fn((x) => ({ id: 'act-1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      createQueryBuilder: vi.fn(() => ({
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([
          { type: 'sale', status: 'completed', amount: 80000, durationMinutes: 60 },
          { type: 'purchase', status: 'completed', amount: 30000, durationMinutes: 20 },
          { type: 'task', status: 'completed', amount: 0, durationMinutes: 40 },
        ]),
      })),
    };
    const finance = { send: vi.fn(() => of({ id: 'fin-3' })) };
    const time = { send: vi.fn(() => of({ id: 'tm-3' })) };

    const service = new BusinessService(
      clientRepo as never,
      projectRepo as never,
      activityRepo as never,
      finance as never,
      time as never,
    );

    const act = await service.createActivity('u1', {
      date: '2026-12-16',
      type: 'sale',
      title: 'Client Delivery',
      amount: 80000,
      durationMinutes: 60,
      recordFinance: true,
      recordTime: true,
    });
    expect(act.financeTransactionId).toBe('fin-3');
    expect(act.timeLogId).toBe('tm-3');

    const pl = await service.profitLoss('u1');
    expect(pl.totalSales).toBe(80000);
    expect(pl.businessPurchases).toBe(30000);
    expect(pl.netProfit).toBe(50000);
    expect(pl.ongoingProjects).toBe(2);
    expect(pl.completedTasks).toBe(1);
  });
});
