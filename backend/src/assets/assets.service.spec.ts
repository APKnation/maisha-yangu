import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AssetsService } from './assets.service.js';

describe('AssetsService', () => {
  it('computes total asset valuation and maintenance cost', async () => {
    const assetRepo = {
      create: vi.fn((x) => ({ id: 'a1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      find: vi.fn().mockResolvedValue([
        { status: 'active', purchaseValue: 1000000, currentValue: 900000 },
        { status: 'damaged', purchaseValue: 200000, currentValue: 100000 },
        { status: 'disposed', purchaseValue: 50000, currentValue: 0 },
      ]),
    };
    const maintRepo = {
      create: vi.fn((x) => ({ id: 'm1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      find: vi.fn().mockResolvedValue([{ cost: 35000 }, { cost: 15000 }]),
    };
    const finance = { send: vi.fn(() => of({ id: 'fin-6' })) };
    const service = new AssetsService(
      assetRepo as never,
      maintRepo as never,
      finance as never,
    );

    const s = await service.summary('u1');
    expect(s.totalAssets).toBe(3);
    expect(s.activeAssets).toBe(1);
    expect(s.damagedAssets).toBe(1);
    expect(s.totalPurchaseValue).toBe(1200000);
    expect(s.totalCurrentValue).toBe(1000000);
    expect(s.totalMaintenanceCost).toBe(50000);
  });
});
