import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { FinanceService } from './finance.service.js';

function makeRepo() {
  return {
    create: vi.fn((x) => ({ id: 'fin-1', status: 'completed', ...x })),
    save: vi.fn((x) => Promise.resolve(x)),
    findOne: vi.fn(),
    remove: vi.fn(),
    createQueryBuilder: vi.fn(() => {
      const qb = {
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([
          { id: '1', type: 'income', status: 'completed', amount: 100000 },
          { id: '2', type: 'expense', status: 'completed', amount: 25000 },
          { id: '3', type: 'savings', status: 'completed', amount: 15000 },
          { id: '4', type: 'bill', status: 'cancelled', amount: 5000 },
        ]),
      };
      return qb;
    }),
  };
}

describe('FinanceService', () => {
  it('computes summary and fetches bankroll balance', async () => {
    const repo = makeRepo();
    const bankroll = { send: vi.fn(() => of({ balance: 50000 })) };
    const service = new FinanceService(repo as never, bankroll as never);

    const summary = await service.summary('u1');
    expect(summary.income).toBe(100000);
    expect(summary.expenses).toBe(25000);
    expect(summary.savings).toBe(15000);
    expect(summary.bills).toBe(0);
    expect(summary.netCashFlow).toBe(75000);
    expect(summary.bankrollBalance).toBe(50000);
  });

  it('throws NotFoundException and ForbiddenException on ownership check', async () => {
    const repo = makeRepo();
    const service = new FinanceService(repo as never, { send: vi.fn() } as never);
    repo.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne('missing', 'u1')).rejects.toThrow(NotFoundException);

    repo.findOne.mockResolvedValueOnce({ id: '1', userId: 'other', amount: 10 });
    await expect(service.findOne('1', 'u1')).rejects.toThrow(ForbiddenException);
  });
});
