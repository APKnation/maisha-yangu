import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { money } from '../common/day.js';
import { call, PATTERNS } from '../common/services.js';
import { HealthLog, type HealthCategory } from './health-log.entity.js';
import type {
  CreateHealthLogDto,
  UpdateHealthLogDto,
} from './dto/health-log.dto.js';

export interface HealthFilters {
  userId: string;
  category?: HealthCategory;
  startDate?: string;
  endDate?: string;
}

export interface HealthSummary {
  workoutsCount: number;
  totalExerciseMinutes: number;
  waterIntakeLiters: number;
  latestWeightKg: number | null;
  averageSleepHours: number | null;
  hospitalAppointments: number;
  totalCost: number;
}

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(HealthLog)
    private readonly repo: Repository<HealthLog>,
    @Inject('FINANCE') private readonly finance: ClientProxy,
  ) {}

  async create(userId: string, dto: CreateHealthLogDto): Promise<HealthLog> {
    const log = this.repo.create({
      userId,
      date: dto.date,
      category: dto.category,
      title: dto.title,
      value: dto.value ?? null,
      unit: dto.unit ?? null,
      sleepTime: dto.sleepTime ?? null,
      wakeTime: dto.wakeTime ?? null,
      bodyCondition: dto.bodyCondition ?? null,
      doctorOrFacility: dto.doctorOrFacility ?? null,
      dosage: dto.dosage ?? null,
      cost: dto.cost ?? 0,
      daybookEntryId: dto.daybookEntryId ?? null,
      goalId: dto.goalId ?? null,
      notes: dto.notes ?? null,
    });
    const saved = await this.repo.save(log);

    if (dto.recordExpense && (dto.cost ?? 0) > 0) {
      try {
        const tx = await call<{ id: string }>(
          this.finance,
          PATTERNS.finance.create,
          {
            userId,
            dto: {
              date: dto.date,
              type: 'expense',
              title: dto.title,
              amount: dto.cost,
              category: 'health',
              linkedModule: 'health',
              linkedEntityId: saved.id,
            },
          },
        );
        saved.financeTransactionId = tx.id;
        await this.repo.save(saved);
      } catch {
        // Finance service unavailable; health log remains saved.
      }
    }

    return this.normalize(saved);
  }

  async findAll(
    userId: string,
    filters: Omit<HealthFilters, 'userId'> = {},
  ): Promise<HealthLog[]> {
    const qb = this.repo
      .createQueryBuilder('h')
      .where('h.userId = :userId', { userId });
    if (filters.category) {
      qb.andWhere('h.category = :category', { category: filters.category });
    }
    if (filters.startDate) {
      qb.andWhere('h.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      qb.andWhere('h.date <= :endDate', { endDate: filters.endDate });
    }
    qb.orderBy('h.date', 'DESC').addOrderBy('h.createdAt', 'DESC');
    const rows = await qb.getMany();
    return rows.map((r) => this.normalize(r));
  }

  async findOne(id: string, userId: string): Promise<HealthLog> {
    const log = await this.repo.findOne({ where: { id } });
    if (!log) throw new NotFoundException(`Health log "${id}" not found.`);
    if (log.userId !== userId) {
      throw new ForbiddenException('You do not own this health log.');
    }
    return this.normalize(log);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateHealthLogDto,
  ): Promise<HealthLog> {
    const log = await this.findOne(id, userId);
    Object.assign(log, dto);
    const saved = await this.repo.save(log);
    return this.normalize(saved);
  }

  async remove(id: string, userId: string): Promise<void> {
    const log = await this.findOne(id, userId);
    await this.repo.remove(log);
  }

  async summary(
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<HealthSummary> {
    const logs = await this.findAll(userId, { startDate, endDate });
    let workoutsCount = 0;
    let totalExerciseMinutes = 0;
    let waterIntakeLiters = 0;
    let latestWeightKg: number | null = null;
    let sleepTotal = 0;
    let sleepCount = 0;
    let hospitalAppointments = 0;
    let totalCost = 0;

    for (const log of logs) {
      totalCost = money(totalCost + Number(log.cost));
      const val = log.value !== null ? Number(log.value) : 0;
      if (log.category === 'exercise') {
        workoutsCount += 1;
        totalExerciseMinutes += val;
      } else if (log.category === 'water_intake') {
        waterIntakeLiters = money(waterIntakeLiters + val);
      } else if (log.category === 'weight' && latestWeightKg === null && log.value !== null) {
        latestWeightKg = val;
      } else if (log.category === 'sleep' && log.value !== null) {
        sleepTotal += val;
        sleepCount += 1;
      } else if (log.category === 'hospital_appointment') {
        hospitalAppointments += 1;
      }
    }

    return {
      workoutsCount,
      totalExerciseMinutes: money(totalExerciseMinutes),
      waterIntakeLiters,
      latestWeightKg,
      averageSleepHours: sleepCount > 0 ? money(sleepTotal / sleepCount) : null,
      hospitalAppointments,
      totalCost,
    };
  }

  private normalize(log: HealthLog): HealthLog {
    log.cost = Number(log.cost);
    if (log.value !== null) log.value = Number(log.value);
    return log;
  }
}
