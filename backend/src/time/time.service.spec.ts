import { describe, expect, it, vi } from 'vitest';
import { TimeService } from './time.service.js';

describe('TimeService', () => {
  it('computes daily time breakdown', async () => {
    const repo = {
      create: vi.fn((x) => ({ id: 'tm1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      createQueryBuilder: vi.fn(() => ({
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([
          { category: 'wake_up', startTime: '06:15', durationMinutes: 0, completed: true },
          { category: 'work', startTime: '08:00', durationMinutes: 240, completed: true },
          { category: 'rest', startTime: '12:00', durationMinutes: 60, completed: true },
          { category: 'social_media', startTime: '18:00', durationMinutes: 45, completed: true },
          { category: 'daily_goal', startTime: null, durationMinutes: 0, completed: true },
        ]),
      })),
    };
    const service = new TimeService(repo as never);

    const s = await service.dailySummary('u1', '2026-12-16');
    expect(s.wakeUpTime).toBe('06:15');
    expect(s.workMinutes).toBe(240);
    expect(s.restMinutes).toBe(60);
    expect(s.socialMediaMinutes).toBe(45);
    expect(s.completedDailyGoals).toBe(1);
  });
});
