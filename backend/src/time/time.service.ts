import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimeEntry, type TimeCategory } from './time-entry.entity.js';
import type {
  CreateTimeEntryDto,
  UpdateTimeEntryDto,
} from './dto/time-entry.dto.js';

export interface TimeFilters {
  userId: string;
  category?: TimeCategory;
  startDate?: string;
  endDate?: string;
}

export interface DailyTimeSummary {
  date: string;
  wakeUpTime: string | null;
  workMinutes: number;
  restMinutes: number;
  socialMediaMinutes: number;
  completedActivities: number;
  completedDailyGoals: number;
  totalScheduledCount: number;
}

@Injectable()
export class TimeService {
  constructor(
    @InjectRepository(TimeEntry)
    private readonly repo: Repository<TimeEntry>,
  ) {}

  create(userId: string, dto: CreateTimeEntryDto): Promise<TimeEntry> {
    const entry = this.repo.create({
      userId,
      date: dto.date,
      category: dto.category,
      title: dto.title,
      startTime: dto.startTime ?? null,
      endTime: dto.endTime ?? null,
      durationMinutes: dto.durationMinutes ?? 0,
      completed: dto.completed ?? false,
      linkedModule: dto.linkedModule ?? null,
      linkedEntityId: dto.linkedEntityId ?? null,
      goalId: dto.goalId ?? null,
      notes: dto.notes ?? null,
    });
    return this.repo.save(entry);
  }

  findAll(
    userId: string,
    filters: Omit<TimeFilters, 'userId'> = {},
  ): Promise<TimeEntry[]> {
    const qb = this.repo
      .createQueryBuilder('t')
      .where('t.userId = :userId', { userId });
    if (filters.category) {
      qb.andWhere('t.category = :category', { category: filters.category });
    }
    if (filters.startDate) {
      qb.andWhere('t.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      qb.andWhere('t.date <= :endDate', { endDate: filters.endDate });
    }
    qb.orderBy('t.date', 'DESC').addOrderBy('t.startTime', 'ASC');
    return qb.getMany();
  }

  async findOne(id: string, userId: string): Promise<TimeEntry> {
    const entry = await this.repo.findOne({ where: { id } });
    if (!entry) throw new NotFoundException(`Time entry "${id}" not found.`);
    if (entry.userId !== userId) {
      throw new ForbiddenException('You do not own this time entry.');
    }
    return entry;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateTimeEntryDto,
  ): Promise<TimeEntry> {
    const entry = await this.findOne(id, userId);
    Object.assign(entry, dto);
    return this.repo.save(entry);
  }

  async remove(id: string, userId: string): Promise<void> {
    const entry = await this.findOne(id, userId);
    await this.repo.remove(entry);
  }

  async dailySummary(userId: string, date: string): Promise<DailyTimeSummary> {
    const entries = await this.findAll(userId, {
      startDate: date,
      endDate: date,
    });
    let wakeUpTime: string | null = null;
    let workMinutes = 0;
    let restMinutes = 0;
    let socialMediaMinutes = 0;
    let completedActivities = 0;
    let completedDailyGoals = 0;
    let totalScheduledCount = 0;

    for (const e of entries) {
      if (e.category === 'wake_up' && e.startTime) wakeUpTime = e.startTime;
      else if (e.category === 'work') workMinutes += e.durationMinutes;
      else if (e.category === 'rest') restMinutes += e.durationMinutes;
      else if (e.category === 'social_media') {
        socialMediaMinutes += e.durationMinutes;
      } else if (e.category === 'activity' && e.completed) {
        completedActivities += 1;
      } else if (e.category === 'daily_goal' && e.completed) {
        completedDailyGoals += 1;
      } else if (e.category === 'schedule') {
        totalScheduledCount += 1;
      }
    }

    return {
      date,
      wakeUpTime,
      workMinutes,
      restMinutes,
      socialMediaMinutes,
      completedActivities,
      completedDailyGoals,
      totalScheduledCount,
    };
  }
}
