import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { TransportService } from './transport.service.js';

describe('TransportService', () => {
  it('summarizes transport costs, distance, and fuel', async () => {
    const repo = {
      create: vi.fn((x) => ({ id: 't1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      createQueryBuilder: vi.fn(() => ({
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([
          { category: 'fuel', cost: 20000, distanceKm: 120, fuelLiters: 6.5 },
          { category: 'fare', cost: 2000, distanceKm: 10, fuelLiters: null },
          { category: 'trip', cost: 0, distanceKm: 50, fuelLiters: null },
        ]),
      })),
    };
    const finance = { send: vi.fn(() => of({ id: 'fin-2' })) };
    const service = new TransportService(repo as never, finance as never);

    const s = await service.summary('u1');
    expect(s.totalCost).toBe(22000);
    expect(s.fuelCost).toBe(20000);
    expect(s.fareCost).toBe(2000);
    expect(s.totalDistanceKm).toBe(180);
    expect(s.totalFuelLiters).toBe(6.5);
    expect(s.tripsCount).toBe(1);
  });
});
