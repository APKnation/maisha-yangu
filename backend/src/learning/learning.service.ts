import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { call, PATTERNS } from '../common/services.js';
import {
  LearningLog,
  type LearningCategory,
  type LearningStatus,
} from './learning-log.entity.js';
import type {
  CreateLearningLogDto,
  UpdateLearningLogDto,
} from './dto/learning-log.dto.js';

export interface LearningFilters {
  userId: string;
  category?: LearningCategory;
  status?: LearningStatus;
  startDate?: string;
  endDate?: string;
}

export interface LearningSummary {
  totalStudyMinutes: number;
  booksCompleted: number;
  coursesCompleted: number;
  lessonsCompleted: number;
  skillsAcquired: number;
  examsLogged: number;
}

@Injectable()
export class LearningService {
  constructor(
    @InjectRepository(LearningLog)
    private readonly repo: Repository<LearningLog>,
    @Inject('TIME') private readonly time: ClientProxy,
  ) {}

  async create(
    userId: string,
    dto: CreateLearningLogDto,
  ): Promise<LearningLog> {
    const log = this.repo.create({
      userId,
      date: dto.date,
      category: dto.category,
      title: dto.title,
      providerOrAuthor: dto.providerOrAuthor ?? null,
      status: dto.status ?? 'in_progress',
      durationMinutes: dto.durationMinutes ?? 0,
      progressPercent: dto.progressPercent ?? 0,
      score: dto.score ?? null,
      dueDate: dto.dueDate ?? null,
      skillName: dto.skillName ?? null,
      goalId: dto.goalId ?? null,
      notes: dto.notes ?? null,
    });
    const saved = await this.repo.save(log);

    if (dto.recordTime && (dto.durationMinutes ?? 0) > 0) {
      try {
        const t = await call<{ id: string }>(this.time, PATTERNS.time.create, {
          userId,
          dto: {
            date: dto.date,
            category: 'activity',
            title: `Study: ${dto.title}`,
            durationMinutes: dto.durationMinutes,
            completed: saved.status === 'completed',
            linkedModule: 'learning',
            linkedEntityId: saved.id,
            goalId: dto.goalId ?? null,
          },
        });
        saved.timeLogId = t.id;
        await this.repo.save(saved);
      } catch {
        // Time service unavailable.
      }
    }

    return this.normalize(saved);
  }

  async findAll(
    userId: string,
    filters: Omit<LearningFilters, 'userId'> = {},
  ): Promise<LearningLog[]> {
    const qb = this.repo
      .createQueryBuilder('l')
      .where('l.userId = :userId', { userId });
    if (filters.category) {
      qb.andWhere('l.category = :category', { category: filters.category });
    }
    if (filters.status) {
      qb.andWhere('l.status = :status', { status: filters.status });
    }
    if (filters.startDate) {
      qb.andWhere('l.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      qb.andWhere('l.date <= :endDate', { endDate: filters.endDate });
    }
    qb.orderBy('l.date', 'DESC').addOrderBy('l.createdAt', 'DESC');
    const rows = await qb.getMany();
    return rows.map((r) => this.normalize(r));
  }

  async findOne(id: string, userId: string): Promise<LearningLog> {
    const log = await this.repo.findOne({ where: { id } });
    if (!log) throw new NotFoundException(`Learning log "${id}" not found.`);
    if (log.userId !== userId) {
      throw new ForbiddenException('You do not own this learning log.');
    }
    return this.normalize(log);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateLearningLogDto,
  ): Promise<LearningLog> {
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
  ): Promise<LearningSummary> {
    const logs = await this.findAll(userId, { startDate, endDate });
    let totalStudyMinutes = 0;
    let booksCompleted = 0;
    let coursesCompleted = 0;
    let lessonsCompleted = 0;
    let skillsAcquired = 0;
    let examsLogged = 0;

    for (const l of logs) {
      totalStudyMinutes += l.durationMinutes;
      if (l.category === 'book' && l.status === 'completed') booksCompleted += 1;
      else if (l.category === 'course' && l.status === 'completed') {
        coursesCompleted += 1;
      } else if (l.category === 'lesson' && l.status === 'completed') {
        lessonsCompleted += 1;
      } else if (l.category === 'skill') skillsAcquired += 1;
      else if (l.category === 'exam_assignment') examsLogged += 1;
    }

    return {
      totalStudyMinutes,
      booksCompleted,
      coursesCompleted,
      lessonsCompleted,
      skillsAcquired,
      examsLogged,
    };
  }

  private normalize(l: LearningLog): LearningLog {
    if (l.score !== null) l.score = Number(l.score);
    return l;
  }
}
