import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { LearningService } from './learning.service.js';

describe('LearningService', () => {
  it('summarizes study time and completed items, and syncs to Time', async () => {
    const repo = {
      create: vi.fn((x) => ({ id: 'l1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      createQueryBuilder: vi.fn(() => ({
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([
          { category: 'book', status: 'completed', durationMinutes: 120, score: null },
          { category: 'course', status: 'completed', durationMinutes: 90, score: null },
          { category: 'skill', status: 'in_progress', durationMinutes: 30, score: null },
        ]),
      })),
    };
    const time = { send: vi.fn(() => of({ id: 'tm-4' })) };
    const service = new LearningService(repo as never, time as never);

    const log = await service.create('u1', {
      date: '2026-12-16',
      category: 'book',
      title: 'Clean Architecture',
      durationMinutes: 60,
      recordTime: true,
    });
    expect(log.timeLogId).toBe('tm-4');

    const s = await service.summary('u1');
    expect(s.totalStudyMinutes).toBe(240);
    expect(s.booksCompleted).toBe(1);
    expect(s.coursesCompleted).toBe(1);
    expect(s.skillsAcquired).toBe(1);
  });
});
