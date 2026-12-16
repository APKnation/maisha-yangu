import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type FindOptionsWhere } from 'typeorm';
import { money } from '../common/day.js';
import { call, PATTERNS } from '../common/services.js';
import { Client } from './client.entity.js';
import { Project, type ProjectStatus } from './project.entity.js';
import {
  BusinessActivity,
  type BusinessActivityType,
} from './business-activity.entity.js';
import type {
  CreateBusinessActivityDto,
  CreateClientDto,
  CreateProjectDto,
  UpdateBusinessActivityDto,
  UpdateClientDto,
  UpdateProjectDto,
} from './dto/business.dto.js';

export interface BusinessActivityFilters {
  userId: string;
  type?: BusinessActivityType;
  projectId?: string;
  clientId?: string;
  startDate?: string;
  endDate?: string;
}

export interface ProfitLossSummary {
  totalSales: number;
  paymentsReceived: number;
  businessPurchases: number;
  netProfit: number;
  totalWorkMinutes: number;
  ongoingProjects: number;
  completedTasks: number;
}

@Injectable()
export class BusinessService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    @InjectRepository(BusinessActivity)
    private readonly activityRepo: Repository<BusinessActivity>,
    @Inject('FINANCE') private readonly finance: ClientProxy,
    @Inject('TIME') private readonly time: ClientProxy,
  ) {}

  // Clients
  createClient(userId: string, dto: CreateClientDto): Promise<Client> {
    const client = this.clientRepo.create({
      userId,
      name: dto.name,
      phone: dto.phone ?? null,
      email: dto.email ?? null,
      company: dto.company ?? null,
      notes: dto.notes ?? null,
    });
    return this.clientRepo.save(client);
  }

  findAllClients(userId: string): Promise<Client[]> {
    return this.clientRepo.find({ where: { userId }, order: { name: 'ASC' } });
  }

  async findOneClient(id: string, userId: string): Promise<Client> {
    const client = await this.clientRepo.findOne({ where: { id } });
    if (!client) throw new NotFoundException(`Client "${id}" not found.`);
    if (client.userId !== userId) {
      throw new ForbiddenException('You do not own this client.');
    }
    return client;
  }

  async updateClient(
    id: string,
    userId: string,
    dto: UpdateClientDto,
  ): Promise<Client> {
    const client = await this.findOneClient(id, userId);
    Object.assign(client, dto);
    return this.clientRepo.save(client);
  }

  async removeClient(id: string, userId: string): Promise<void> {
    const client = await this.findOneClient(id, userId);
    await this.clientRepo.remove(client);
  }

  // Projects
  async createProject(userId: string, dto: CreateProjectDto): Promise<Project> {
    if (dto.clientId) await this.findOneClient(dto.clientId, userId);
    const project = this.projectRepo.create({
      userId,
      title: dto.title,
      description: dto.description ?? null,
      status: dto.status ?? 'ongoing',
      startDate: dto.startDate ?? null,
      deadline: dto.deadline ?? null,
      budget: dto.budget ?? 0,
      clientId: dto.clientId ?? null,
    });
    const saved = await this.projectRepo.save(project);
    saved.budget = Number(saved.budget);
    return saved;
  }

  async findAllProjects(
    userId: string,
    status?: ProjectStatus,
  ): Promise<Project[]> {
    const where: FindOptionsWhere<Project> = { userId };
    if (status) where.status = status;
    const rows = await this.projectRepo.find({
      where,
      order: { createdAt: 'DESC' },
    });
    return rows.map((p) => {
      p.budget = Number(p.budget);
      return p;
    });
  }

  async findOneProject(id: string, userId: string): Promise<Project> {
    const project = await this.projectRepo.findOne({ where: { id } });
    if (!project) throw new NotFoundException(`Project "${id}" not found.`);
    if (project.userId !== userId) {
      throw new ForbiddenException('You do not own this project.');
    }
    project.budget = Number(project.budget);
    return project;
  }

  async updateProject(
    id: string,
    userId: string,
    dto: UpdateProjectDto,
  ): Promise<Project> {
    const project = await this.findOneProject(id, userId);
    if (dto.clientId) await this.findOneClient(dto.clientId, userId);
    Object.assign(project, dto);
    const saved = await this.projectRepo.save(project);
    saved.budget = Number(saved.budget);
    return saved;
  }

  async removeProject(id: string, userId: string): Promise<void> {
    const project = await this.findOneProject(id, userId);
    await this.projectRepo.remove(project);
  }

  // Activities
  async createActivity(
    userId: string,
    dto: CreateBusinessActivityDto,
  ): Promise<BusinessActivity> {
    if (dto.projectId) await this.findOneProject(dto.projectId, userId);
    if (dto.clientId) await this.findOneClient(dto.clientId, userId);

    const activity = this.activityRepo.create({
      userId,
      date: dto.date,
      type: dto.type,
      title: dto.title,
      status: dto.status ?? 'completed',
      amount: dto.amount ?? 0,
      durationMinutes: dto.durationMinutes ?? 0,
      projectId: dto.projectId ?? null,
      clientId: dto.clientId ?? null,
      notes: dto.notes ?? null,
    });
    const saved = await this.activityRepo.save(activity);

    if (
      dto.recordFinance &&
      (dto.amount ?? 0) > 0 &&
      (dto.type === 'sale' ||
        dto.type === 'payment_received' ||
        dto.type === 'purchase')
    ) {
      try {
        const tx = await call<{ id: string }>(
          this.finance,
          PATTERNS.finance.create,
          {
            userId,
            dto: {
              date: dto.date,
              type: dto.type === 'purchase' ? 'purchase' : 'income',
              title: dto.title,
              amount: dto.amount,
              category: 'business',
              linkedModule: 'business',
              linkedEntityId: saved.id,
            },
          },
        );
        saved.financeTransactionId = tx.id;
      } catch {
        // Finance service unavailable.
      }
    }

    if (dto.recordTime && (dto.durationMinutes ?? 0) > 0) {
      try {
        const t = await call<{ id: string }>(this.time, PATTERNS.time.create, {
          userId,
          dto: {
            date: dto.date,
            category: 'work',
            title: dto.title,
            durationMinutes: dto.durationMinutes,
            completed: saved.status === 'completed',
            linkedModule: 'business',
            linkedEntityId: saved.id,
          },
        });
        saved.timeLogId = t.id;
      } catch {
        // Time service unavailable.
      }
    }

    if (saved.financeTransactionId || saved.timeLogId) {
      await this.activityRepo.save(saved);
    }

    return this.normalizeActivity(saved);
  }

  async findAllActivities(
    userId: string,
    filters: Omit<BusinessActivityFilters, 'userId'> = {},
  ): Promise<BusinessActivity[]> {
    const qb = this.activityRepo
      .createQueryBuilder('a')
      .where('a.userId = :userId', { userId });
    if (filters.type) qb.andWhere('a.type = :type', { type: filters.type });
    if (filters.projectId) {
      qb.andWhere('a.projectId = :projectId', { projectId: filters.projectId });
    }
    if (filters.clientId) {
      qb.andWhere('a.clientId = :clientId', { clientId: filters.clientId });
    }
    if (filters.startDate) {
      qb.andWhere('a.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      qb.andWhere('a.date <= :endDate', { endDate: filters.endDate });
    }
    qb.orderBy('a.date', 'DESC').addOrderBy('a.createdAt', 'DESC');
    const rows = await qb.getMany();
    return rows.map((r) => this.normalizeActivity(r));
  }

  async findOneActivity(
    id: string,
    userId: string,
  ): Promise<BusinessActivity> {
    const activity = await this.activityRepo.findOne({ where: { id } });
    if (!activity) {
      throw new NotFoundException(`Business activity "${id}" not found.`);
    }
    if (activity.userId !== userId) {
      throw new ForbiddenException('You do not own this business activity.');
    }
    return this.normalizeActivity(activity);
  }

  async updateActivity(
    id: string,
    userId: string,
    dto: UpdateBusinessActivityDto,
  ): Promise<BusinessActivity> {
    const activity = await this.findOneActivity(id, userId);
    if (dto.projectId) await this.findOneProject(dto.projectId, userId);
    if (dto.clientId) await this.findOneClient(dto.clientId, userId);
    Object.assign(activity, dto);
    const saved = await this.activityRepo.save(activity);
    return this.normalizeActivity(saved);
  }

  async removeActivity(id: string, userId: string): Promise<void> {
    const activity = await this.findOneActivity(id, userId);
    await this.activityRepo.remove(activity);
  }

  async profitLoss(
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<ProfitLossSummary> {
    const [activities, ongoingProjects] = await Promise.all([
      this.findAllActivities(userId, { startDate, endDate }),
      this.projectRepo.count({ where: { userId, status: 'ongoing' } }),
    ]);

    let totalSales = 0;
    let paymentsReceived = 0;
    let businessPurchases = 0;
    let totalWorkMinutes = 0;
    let completedTasks = 0;

    for (const a of activities) {
      const amt = Number(a.amount);
      totalWorkMinutes += a.durationMinutes;
      if (a.type === 'sale') totalSales = money(totalSales + amt);
      else if (a.type === 'payment_received') {
        paymentsReceived = money(paymentsReceived + amt);
      } else if (a.type === 'purchase') {
        businessPurchases = money(businessPurchases + amt);
      } else if (a.type === 'task' && a.status === 'completed') {
        completedTasks += 1;
      }
    }

    return {
      totalSales,
      paymentsReceived,
      businessPurchases,
      netProfit: money(totalSales - businessPurchases),
      totalWorkMinutes,
      ongoingProjects,
      completedTasks,
    };
  }

  private normalizeActivity(a: BusinessActivity): BusinessActivity {
    a.amount = Number(a.amount);
    return a;
  }
}
