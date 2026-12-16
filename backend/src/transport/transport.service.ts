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
import {
  TransportLog,
  type TransportCategory,
  type VehicleType,
} from './transport-log.entity.js';
import type {
  CreateTransportLogDto,
  UpdateTransportLogDto,
} from './dto/transport-log.dto.js';

export interface TransportFilters {
  userId: string;
  category?: TransportCategory;
  vehicleType?: VehicleType;
  startDate?: string;
  endDate?: string;
}

export interface TransportSummary {
  totalCost: number;
  fareCost: number;
  fuelCost: number;
  parkingCost: number;
  maintenanceCost: number;
  totalDistanceKm: number;
  totalFuelLiters: number;
  tripsCount: number;
}

@Injectable()
export class TransportService {
  constructor(
    @InjectRepository(TransportLog)
    private readonly repo: Repository<TransportLog>,
    @Inject('FINANCE') private readonly finance: ClientProxy,
  ) {}

  async create(
    userId: string,
    dto: CreateTransportLogDto,
  ): Promise<TransportLog> {
    const log = this.repo.create({
      userId,
      date: dto.date,
      category: dto.category,
      vehicleType: dto.vehicleType ?? 'other',
      title: dto.title,
      origin: dto.origin ?? null,
      destination: dto.destination ?? null,
      distanceKm: dto.distanceKm ?? 0,
      fuelLiters: dto.fuelLiters ?? null,
      cost: dto.cost ?? 0,
      assetId: dto.assetId ?? null,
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
              category: 'transport',
              linkedModule: 'transport',
              linkedEntityId: saved.id,
            },
          },
        );
        saved.financeTransactionId = tx.id;
        await this.repo.save(saved);
      } catch {
        // Finance service unavailable; transport log remains saved.
      }
    }

    return this.normalize(saved);
  }

  async findAll(
    userId: string,
    filters: Omit<TransportFilters, 'userId'> = {},
  ): Promise<TransportLog[]> {
    const qb = this.repo
      .createQueryBuilder('t')
      .where('t.userId = :userId', { userId });
    if (filters.category) {
      qb.andWhere('t.category = :category', { category: filters.category });
    }
    if (filters.vehicleType) {
      qb.andWhere('t.vehicleType = :vehicleType', {
        vehicleType: filters.vehicleType,
      });
    }
    if (filters.startDate) {
      qb.andWhere('t.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      qb.andWhere('t.date <= :endDate', { endDate: filters.endDate });
    }
    qb.orderBy('t.date', 'DESC').addOrderBy('t.createdAt', 'DESC');
    const rows = await qb.getMany();
    return rows.map((r) => this.normalize(r));
  }

  async findOne(id: string, userId: string): Promise<TransportLog> {
    const log = await this.repo.findOne({ where: { id } });
    if (!log) throw new NotFoundException(`Transport log "${id}" not found.`);
    if (log.userId !== userId) {
      throw new ForbiddenException('You do not own this transport log.');
    }
    return this.normalize(log);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateTransportLogDto,
  ): Promise<TransportLog> {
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
  ): Promise<TransportSummary> {
    const logs = await this.findAll(userId, { startDate, endDate });
    let totalCost = 0;
    let fareCost = 0;
    let fuelCost = 0;
    let parkingCost = 0;
    let maintenanceCost = 0;
    let totalDistanceKm = 0;
    let totalFuelLiters = 0;
    let tripsCount = 0;

    for (const log of logs) {
      const cost = Number(log.cost);
      totalCost = money(totalCost + cost);
      totalDistanceKm = money(totalDistanceKm + Number(log.distanceKm));
      if (log.fuelLiters !== null) {
        totalFuelLiters = money(totalFuelLiters + Number(log.fuelLiters));
      }
      if (log.category === 'fare') fareCost = money(fareCost + cost);
      else if (log.category === 'fuel') fuelCost = money(fuelCost + cost);
      else if (log.category === 'parking') parkingCost = money(parkingCost + cost);
      else if (log.category === 'vehicle_maintenance') {
        maintenanceCost = money(maintenanceCost + cost);
      } else if (log.category === 'trip') {
        tripsCount += 1;
      }
    }

    return {
      totalCost,
      fareCost,
      fuelCost,
      parkingCost,
      maintenanceCost,
      totalDistanceKm,
      totalFuelLiters,
      tripsCount,
    };
  }

  private normalize(log: TransportLog): TransportLog {
    log.cost = Number(log.cost);
    log.distanceKm = Number(log.distanceKm);
    if (log.fuelLiters !== null) log.fuelLiters = Number(log.fuelLiters);
    return log;
  }
}
