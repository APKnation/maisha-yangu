import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { HouseholdService } from './household.service.js';

describe('HouseholdService', () => {
  it('computes stock status and records expense in Finance', async () => {
    const itemRepo = {
      create: vi.fn((x) => ({ id: 'item-1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn().mockResolvedValue({
        id: 'item-1',
        userId: 'u1',
        quantity: 2,
        minThreshold: 2,
        status: 'low',
      }),
      find: vi.fn().mockResolvedValue([]),
      remove: vi.fn(),
    };
    const logRepo = {
      create: vi.fn((x) => ({ id: 'log-1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      createQueryBuilder: vi.fn(),
    };
    const finance = { send: vi.fn(() => of({ id: 'fin-99' })) };

    const service = new HouseholdService(
      itemRepo as never,
      logRepo as never,
      finance as never,
    );

    const item = await service.createItem('u1', { name: 'Rice', quantity: 0 });
    expect(item.status).toBe('out_of_stock');

    const log = await service.createLog('u1', {
      date: '2026-12-16',
      category: 'food_purchase',
      title: 'Buy Rice',
      quantity: 5,
      cost: 15000,
      itemId: 'item-1',
      recordExpense: true,
    });

    expect(finance.send).toHaveBeenCalled();
    expect(log.financeTransactionId).toBe('fin-99');
    expect(itemRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: 7, status: 'in_stock' }),
    );
  });
});
