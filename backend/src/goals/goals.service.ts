import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type FindOptionsWhere } from 'typeorm';
import {
  Goal,
  type GoalDomain,
  type GoalStatus,
  type GoalTimeframe,
} from './goal.entity.js';
import {
  DevelopmentReflection,
  type ReflectionType,
} from './development-reflection.entity.js';
import type {
  CreateGoalDto,
  CreateReflectionDto,
  UpdateGoalDto,
} from './dto/goals.dto.js';

export interface GoalFilters {
  userId: string;
  timeframe?: GoalTimeframe;
  domain?: GoalDomain;
  status?: GoalStatus;
}

export interface GoalsSummary {
  totalGoals: number;
  activeGoals: number;
  achievedGoals: number;
  achievementsLogged: number;
  challengesLogged: number;
  lessonsLearned: number;
}

@Injectable()
export class GoalsService {
  constructor(
    @InjectRepository(Goal)
    private readonly goalRepo: Repository<Goal>,
    @InjectRepository(DevelopmentReflection)
    private readonly reflectionRepo: Repository<DevelopmentReflection>,
  ) {}

  async createGoal(userId: string, dto: CreateGoalDto): Promise<Goal> {
    const goal = this.goalRepo.create({
      userId,
      timeframe: dto.timeframe,
      domain: dto.domain,
      title: dto.title,
      description: dto.description ?? null,
      targetValue: dto.targetValue ?? null,
      currentValue: dto.currentValue ?? 0,
      unit: dto.unit ?? null,
      startDate: dto.startDate ?? null,
      targetDate: dto.targetDate ?? null,
      status: dto.status ?? 'active',
    });
    const saved = await this.goalRepo.save(goal);
    return this.normalize(saved);
  }

  async findAllGoals(
    userId: string,
    filters: Omit<GoalFilters, 'userId'> = {},
  ): Promise<Goal[]> {
    const where: FindOptionsWhere<Goal> = { userId };
    if (filters.timeframe) where.timeframe = filters.timeframe;
    if (filters.domain) where.domain = filters.domain;
    if (filters.status) where.status = filters.status;
    const rows = await this.goalRepo.find({
      where,
      order: { createdAt: 'DESC' },
    });
    return rows.map((r) => this.normalize(r));
  }

  async findOneGoal(id: string, userId: string): Promise<Goal> {
    const goal = await this.goalRepo.findOne({ where: { id } });
    if (!goal) throw new NotFoundException(`Goal "${id}" not found.`);
    if (goal.userId !== userId) {
      throw new ForbiddenException('You do not own this goal.');
    }
    return this.normalize(goal);
  }

  async updateGoal(
    id: string,
    userId: string,
    dto: UpdateGoalDto,
  ): Promise<Goal> {
    const goal = await this.findOneGoal(id, userId);
    Object.assign(goal, dto);
    const saved = await this.goalRepo.save(goal);
    return this.normalize(saved);
  }

  async removeGoal(id: string, userId: string): Promise<void> {
    const goal = await this.findOneGoal(id, userId);
    await this.goalRepo.remove(goal);
  }

  async createReflection(
    userId: string,
    dto: CreateReflectionDto,
  ): Promise<DevelopmentReflection> {
    if (dto.goalId) await this.findOneGoal(dto.goalId, userId);
    const reflection = this.reflectionRepo.create({
      userId,
      date: dto.date,
      type: dto.type,
      title: dto.title,
      description: dto.description ?? null,
      goalId: dto.goalId ?? null,
      daybookEntryId: dto.daybookEntryId ?? null,
    });
    return this.reflectionRepo.save(reflection);
  }

  findAllReflections(
    userId: string,
    type?: ReflectionType,
  ): Promise<DevelopmentReflection[]> {
    const where: FindOptionsWhere<DevelopmentReflection> = { userId };
    if (type) where.type = type;
    return this.reflectionRepo.find({
      where,
      order: { date: 'DESC', createdAt: 'DESC' },
    });
  }

  async updateReflection(
    id: string,
    userId: string,
    dto: Partial<CreateReflectionDto>,
  ): Promise<DevelopmentReflection> {
    const reflection = await this.reflectionRepo.findOne({ where: { id } });
    if (!reflection) {
      throw new NotFoundException(`Reflection "${id}" not found.`);
    }
    if (reflection.userId !== userId) {
      throw new ForbiddenException('You do not own this reflection.');
    }
    if (dto.goalId) await this.findOneGoal(dto.goalId, userId);
    Object.assign(reflection, dto);
    return this.reflectionRepo.save(reflection);
  }

  async removeReflection(id: string, userId: string): Promise<void> {
    const reflection = await this.reflectionRepo.findOne({ where: { id } });
    if (!reflection) {
      throw new NotFoundException(`Reflection "${id}" not found.`);
    }
    if (reflection.userId !== userId) {
      throw new ForbiddenException('You do not own this reflection.');
    }
    await this.reflectionRepo.remove(reflection);
  }

  async summary(userId: string): Promise<GoalsSummary> {
    const [goals, reflections] = await Promise.all([
      this.findAllGoals(userId),
      this.findAllReflections(userId),
    ]);

    return {
      totalGoals: goals.length,
      activeGoals: goals.filter((g) => g.status === 'active').length,
      achievedGoals: goals.filter((g) => g.status === 'achieved').length,
      achievementsLogged: reflections.filter((r) => r.type === 'achievement')
        .length,
      challengesLogged: reflections.filter((r) => r.type === 'challenge')
        .length,
      lessonsLearned: reflections.filter((r) => r.type === 'lesson_learned')
        .length,
    };
  }

  private normalize(g: Goal): Goal {
    g.currentValue = Number(g.currentValue);
    if (g.targetValue !== null) g.targetValue = Number(g.targetValue);
    return g;
  }
}
