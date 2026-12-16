import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { SocialService } from './social.service.js';

describe('SocialService', () => {
  it('summarizes social activities and syncs gifts/contributions to Finance', async () => {
    const contactRepo = { findOne: vi.fn(), find: vi.fn(), create: vi.fn(), save: vi.fn(), remove: vi.fn() };
    const activityRepo = {
      create: vi.fn((x) => ({ id: 's1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      createQueryBuilder: vi.fn(() => ({
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([
          { category: 'family_visit', amount: 0 },
          { category: 'contribution', amount: 20000 },
          { category: 'gift_given', amount: 15000 },
          { category: 'gift_received', amount: 50000 },
        ]),
      })),
    };
    const finance = { send: vi.fn(() => of({ id: 'fin-5' })) };
    const service = new SocialService(
      contactRepo as never,
      activityRepo as never,
      finance as never,
    );

    const act = await service.createActivity('u1', {
      date: '2026-12-16',
      category: 'contribution',
      title: 'Community Fund',
      amount: 20000,
      recordFinance: true,
    });
    expect(act.financeTransactionId).toBe('fin-5');

    const s = await service.summary('u1');
    expect(s.totalActivities).toBe(4);
    expect(s.familyVisits).toBe(1);
    expect(s.contributionsAndHelp).toBe(20000);
    expect(s.giftsGivenValue).toBe(15000);
    expect(s.giftsReceivedValue).toBe(50000);
  });
});
