import { describe, expect, it, vi } from 'vitest';
import { GoalsService } from './goals.service.js';

describe('GoalsService', () => {
  it('summarizes goals and development reflections', async () => {
    const goalRepo = {
      create: vi.fn((x) => ({ id: 'g1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      find: vi.fn().mockResolvedValue([
        { status: 'active', currentValue: 10, targetValue: 100 },
        { status: 'achieved', currentValue: 50, targetValue: 50 },
      ]),
    };
    const reflRepo = {
      create: vi.fn((x) => ({ id: 'r1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      find: vi.fn().mockResolvedValue([
        { type: 'achievement' },
        { type: 'challenge' },
        { type: 'lesson_learned' },
      ]),
    };
    const service = new GoalsService(goalRepo as never, reflRepo as never);

    const s = await service.summary('u1');
    expect(s.totalGoals).toBe(2);
    expect(s.activeGoals).toBe(1);
    expect(s.achievedGoals).toBe(1);
    expect(s.achievementsLogged).toBe(1);
    expect(s.challengesLogged).toBe(1);
    expect(s.lessonsLearned).toBe(1);
  });
});
