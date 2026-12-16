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
import {
  HouseholdItem,
  type StockStatus,
} from './household-item.entity.js';
import {
  HouseholdLog,
  type HouseholdLogCategory,
} from './household-log.entity.js';
import type {
  CreateHouseholdItemDto,
  UpdateHouseholdItemDto,
} from './dto/household-item.dto.js';
import type {
  CreateHouseholdLogDto,
  UpdateHouseholdLogDto,
} from './dto/household-log.dto.js';

export interface HouseholdLogFilters {
  userId: string;
  category?: HouseholdLogCategory;
  startDate?: string;
  endDate?: string;
}

export interface HouseholdSummary {
  totalCost: number;
  foodPurchaseCost: number;
  cookingCost: number;
  utilitiesCost: number;
  mealsLogged: number;
  lowStockItems: number;
  outOfStockItems: number;
}

@Injectable()
export class HouseholdService {
  constructor(
    @InjectRepository(HouseholdItem)
    private readonly itemRepo: Repository<HouseholdItem>,
    @InjectRepository(HouseholdLog)
    private readonly logRepo: Repository<HouseholdLog>,
    @Inject('FINANCE') private readonly finance: ClientProxy,
  ) {}

  private computeStatus(quantity: number, minThreshold: number): StockStatus {
    if (quantity <= 0) return 'out_of_stock';
    if (quantity <= minThreshold) return 'low';
    return 'in_stock';
  }

  async createItem(
    userId: string,
    dto: CreateHouseholdItemDto,
  ): Promise<HouseholdItem> {
    const minThreshold = dto.minThreshold ?? 1;
    const item = this.itemRepo.create({
      userId,
      name: dto.name,
      category: dto.category ?? 'food',
      quantity: dto.quantity,
      unit: dto.unit ?? 'pieces',
      minThreshold,
      status: this.computeStatus(dto.quantity, minThreshold),
      notes: dto.notes ?? null,
    });
    const saved = await this.itemRepo.save(item);
    return this.normalizeItem(saved);
  }

  async findAllItems(
    userId: string,
    status?: StockStatus,
  ): Promise<HouseholdItem[]> {
    const where: FindOptionsWhere<HouseholdItem> = { userId };
    if (status) where.status = status;
    const rows = await this.itemRepo.find({
      where,
      order: { status: 'ASC', name: 'ASC' },
    });
    return rows.map((r) => this.normalizeItem(r));
  }

  async findOneItem(id: string, userId: string): Promise<HouseholdItem> {
    const item = await this.itemRepo.findOne({ where: { id } });
    if (!item) throw new NotFoundException(`Household item "${id}" not found.`);
    if (item.userId !== userId) {
      throw new ForbiddenException('You do not own this household item.');
    }
    return this.normalizeItem(item);
  }

  async updateItem(
    id: string,
    userId: string,
    dto: UpdateHouseholdItemDto,
  ): Promise<HouseholdItem> {
    const item = await this.findOneItem(id, userId);
    Object.assign(item, dto);
    item.status = this.computeStatus(
      Number(item.quantity),
      Number(item.minThreshold),
    );
    const saved = await this.itemRepo.save(item);
    return this.normalizeItem(saved);
  }

  async removeItem(id: string, userId: string): Promise<void> {
    const item = await this.findOneItem(id, userId);
    await this.itemRepo.remove(item);
  }

  async createLog(
    userId: string,
    dto: CreateHouseholdLogDto,
  ): Promise<HouseholdLog> {
    let item: HouseholdItem | null = null;
    if (dto.itemId) {
      item = await this.findOneItem(dto.itemId, userId);
      if (dto.quantity && dto.quantity > 0) {
        const isRestock =
          dto.category === 'food_purchase' || dto.category === 'household_goods';
        const nextQty = isRestock
          ? Number(item.quantity) + dto.quantity
          : Math.max(0, Number(item.quantity) - dto.quantity);
        item.quantity = nextQty;
        item.status = this.computeStatus(nextQty, Number(item.minThreshold));
        await this.itemRepo.save(item);
      }
    }

    const log = this.logRepo.create({
      userId,
      date: dto.date,
      category: dto.category,
      title: dto.title,
      quantity: dto.quantity ?? null,
      unit: dto.unit ?? null,
      cost: dto.cost ?? 0,
      calories: dto.calories ?? null,
      itemId: item?.id ?? null,
      notes: dto.notes ?? null,
    });
    const saved = await this.logRepo.save(log);

    if (dto.recordExpense && (dto.cost ?? 0) > 0) {
      const isUtility =
        dto.category === 'water_usage' ||
        dto.category === 'electricity_usage' ||
        dto.category === 'cooking_gas';
      try {
        const tx = await call<{ id: string }>(
          this.finance,
          PATTERNS.finance.create,
          {
            userId,
            dto: {
              date: dto.date,
              type: isUtility ? 'bill' : 'purchase',
              title: dto.title,
              amount: dto.cost,
              category: 'household',
              linkedModule: 'household',
              linkedEntityId: saved.id,
            },
          },
        );
        saved.financeTransactionId = tx.id;
        await this.logRepo.save(saved);
      } catch {
        // Finance service unavailable; log remains saved.
      }
    }

    return this.normalizeLog(saved);
  }

  async findAllLogs(
    userId: string,
    filters: Omit<HouseholdLogFilters, 'userId'> = {},
  ): Promise<HouseholdLog[]> {
    const qb = this.logRepo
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
    return rows.map((r) => this.normalizeLog(r));
  }

  async findOneLog(id: string, userId: string): Promise<HouseholdLog> {
    const log = await this.logRepo.findOne({ where: { id } });
    if (!log) throw new NotFoundException(`Household log "${id}" not found.`);
    if (log.userId !== userId) {
      throw new ForbiddenException('You do not own this household log.');
    }
    return this.normalizeLog(log);
  }

  async updateLog(
    id: string,
    userId: string,
    dto: UpdateHouseholdLogDto,
  ): Promise<HouseholdLog> {
    const log = await this.findOneLog(id, userId);
    Object.assign(log, dto);
    const saved = await this.logRepo.save(log);
    return this.normalizeLog(saved);
  }

  async removeLog(id: string, userId: string): Promise<void> {
    const log = await this.findOneLog(id, userId);
    await this.logRepo.remove(log);
  }

  async summary(
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<HouseholdSummary> {
    const [logs, items] = await Promise.all([
      this.findAllLogs(userId, { startDate, endDate }),
      this.findAllItems(userId),
    ]);
    let totalCost = 0;
    let foodPurchaseCost = 0;
    let cookingCost = 0;
    let utilitiesCost = 0;
    let mealsLogged = 0;

    for (const log of logs) {
      const cost = Number(log.cost);
      totalCost = money(totalCost + cost);
      if (log.category === 'food_purchase') {
        foodPurchaseCost = money(foodPurchaseCost + cost);
      } else if (log.category === 'cooking_cost') {
        cookingCost = money(cookingCost + cost);
      } else if (
        log.category === 'water_usage' ||
        log.category === 'electricity_usage' ||
        log.category === 'cooking_gas'
      ) {
        utilitiesCost = money(utilitiesCost + cost);
      } else if (log.category === 'meal') {
        mealsLogged += 1;
      }
    }

    return {
      totalCost,
      foodPurchaseCost,
      cookingCost,
      utilitiesCost,
      mealsLogged,
      lowStockItems: items.filter((i) => i.status === 'low').length,
      outOfStockItems: items.filter((i) => i.status === 'out_of_stock').length,
    };
  }

  private normalizeItem(item: HouseholdItem): HouseholdItem {
    item.quantity = Number(item.quantity);
    item.minThreshold = Number(item.minThreshold);
    return item;
  }

  private normalizeLog(log: HouseholdLog): HouseholdLog {
    log.cost = Number(log.cost);
    if (log.quantity !== null) log.quantity = Number(log.quantity);
    return log;
  }
}
