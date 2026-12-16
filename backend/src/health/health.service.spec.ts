import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { HealthService } from './health.service.js';

describe('HealthService', () => {
  it('summarizes workouts, water, sleep, weight, and medical costs', async () => {
    const repo = {
      create: vi.fn((x) => ({ id: 'h1', ...x })),
      save: vi.fn((x) => Promise.resolve(x)),
      findOne: vi.fn(),
      remove: vi.fn(),
      createQueryBuilder: vi.fn(() => ({
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([
          { category: 'exercise', value: 45, cost: 0 },
          { category: 'water_intake', value: 2.5, cost: 0 },
          { category: 'sleep', value: 7.5, cost: 0 },
          { category: 'weight', value: 72, cost: 0 },
          { category: 'hospital_appointment', value: null, cost: 30000 },
        ]),
      })),
    };
    const finance = { send: vi.fn(() => of({ id: 'fin-1' })) };
    const service = new HealthService(repo as never, finance as never);

    const s = await service.summary('u1');
    expect(s.workoutsCount).toBe(1);
    expect(s.totalExerciseMinutes).toBe(45);
    expect(s.waterIntakeLiters).toBe(2.5);
    expect(s.averageSleepHours).toBe(7.5);
    expect(s.latestWeightKg).toBe(72);
    expect(s.hospitalAppointments).toBe(1);
    expect(s.totalCost).toBe(30000);
  });
});
