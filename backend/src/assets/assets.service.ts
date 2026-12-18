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
  Asset,
  type AssetCategory,
  type AssetStatus,
} from './asset.entity.js';
import { AssetMaintenance } from './asset-maintenance.entity.js';
import type {
  CreateAssetDto,
  CreateAssetMaintenanceDto,
  UpdateAssetDto,
} from './dto/assets.dto.js';

export interface AssetFilters {
  userId: string;
  category?: AssetCategory;
  status?: AssetStatus;
}

export interface AssetsSummary {
  totalAssets: number;
  activeAssets: number;
  damagedAssets: number;
  totalPurchaseValue: number;
  totalCurrentValue: number;
  totalMaintenanceCost: number;
}

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
    @InjectRepository(AssetMaintenance)
    private readonly maintenanceRepo: Repository<AssetMaintenance>,
    @Inject('FINANCE') private readonly finance: ClientProxy,
  ) {}

  async createAsset(userId: string, dto: CreateAssetDto): Promise<Asset> {
    const purchaseValue = dto.purchaseValue ?? 0;
    const asset = this.assetRepo.create({
      userId,
      name: dto.name,
      category: dto.category,
      status: dto.status ?? 'active',
      purchaseDate: dto.purchaseDate ?? null,
      purchaseValue,
      currentValue: dto.currentValue ?? purchaseValue,
      serialNumber: dto.serialNumber ?? null,
      location: dto.location ?? null,
      notes: dto.notes ?? null,
    });
    const saved = await this.assetRepo.save(asset);

    if (dto.recordPurchase && purchaseValue > 0) {
      const date = dto.purchaseDate ?? new Date().toISOString().slice(0, 10);
      try {
        const tx = await call<{ id: string }>(
          this.finance,
          PATTERNS.finance.create,
          {
            userId,
            dto: {
              date,
              type: 'purchase',
              title: `Asset: ${dto.name}`,
              amount: purchaseValue,
              category: 'assets',
              linkedModule: 'assets',
              linkedEntityId: saved.id,
            },
          },
        );
        saved.financeTransactionId = tx.id;
        await this.assetRepo.save(saved);
      } catch {
        // Finance service unavailable.
      }
    }

    return this.normalizeAsset(saved);
  }

  async findAllAssets(
    userId: string,
    filters: Omit<AssetFilters, 'userId'> = {},
  ): Promise<Asset[]> {
    const where: FindOptionsWhere<Asset> = { userId };
    if (filters.category) where.category = filters.category;
    if (filters.status) where.status = filters.status;
    const rows = await this.assetRepo.find({
      where,
      order: { createdAt: 'DESC' },
    });
    return rows.map((r) => this.normalizeAsset(r));
  }

  async findOneAsset(id: string, userId: string): Promise<Asset> {
    const asset = await this.assetRepo.findOne({ where: { id } });
    if (!asset) throw new NotFoundException(`Asset "${id}" not found.`);
    if (asset.userId !== userId) {
      throw new ForbiddenException('You do not own this asset.');
    }
    return this.normalizeAsset(asset);
  }

  async updateAsset(
    id: string,
    userId: string,
    dto: UpdateAssetDto,
  ): Promise<Asset> {
    const asset = await this.findOneAsset(id, userId);
    Object.assign(asset, dto);
    const saved = await this.assetRepo.save(asset);
    return this.normalizeAsset(saved);
  }

  async removeAsset(id: string, userId: string): Promise<void> {
    const asset = await this.findOneAsset(id, userId);
    await this.assetRepo.remove(asset);
  }

  async createMaintenance(
    userId: string,
    dto: CreateAssetMaintenanceDto,
  ): Promise<AssetMaintenance> {
    await this.findOneAsset(dto.assetId, userId);
    const log = this.maintenanceRepo.create({
      userId,
      assetId: dto.assetId,
      date: dto.date,
      description: dto.description,
      cost: dto.cost ?? 0,
      status: dto.status ?? 'completed',
      notes: dto.notes ?? null,
    });
    const saved = await this.maintenanceRepo.save(log);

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
              title: `Asset Maintenance: ${dto.description}`,
              amount: dto.cost,
              category: 'assets',
              linkedModule: 'assets',
              linkedEntityId: saved.id,
            },
          },
        );
        saved.financeTransactionId = tx.id;
        await this.maintenanceRepo.save(saved);
      } catch {
        // Finance service unavailable.
      }
    }

    saved.cost = Number(saved.cost);
    return saved;
  }

  async findAllMaintenance(
    userId: string,
    assetId?: string,
  ): Promise<AssetMaintenance[]> {
    const where: FindOptionsWhere<AssetMaintenance> = { userId };
    if (assetId) where.assetId = assetId;
    const rows = await this.maintenanceRepo.find({
      where,
      order: { date: 'DESC' },
    });
    return rows.map((r) => {
      r.cost = Number(r.cost);
      return r;
    });
  }

  async updateMaintenance(
    id: string,
    userId: string,
    dto: Partial<CreateAssetMaintenanceDto>,
  ): Promise<AssetMaintenance> {
    const log = await this.maintenanceRepo.findOne({ where: { id } });
    if (!log) {
      throw new NotFoundException(`Asset maintenance "${id}" not found.`);
    }
    if (log.userId !== userId) {
      throw new ForbiddenException('You do not own this maintenance record.');
    }
    Object.assign(log, dto);
    const saved = await this.maintenanceRepo.save(log);
    saved.cost = Number(saved.cost);
    return saved;
  }

  async removeMaintenance(id: string, userId: string): Promise<void> {
    const log = await this.maintenanceRepo.findOne({ where: { id } });
    if (!log) {
      throw new NotFoundException(`Asset maintenance "${id}" not found.`);
    }
    if (log.userId !== userId) {
      throw new ForbiddenException('You do not own this maintenance record.');
    }
    await this.maintenanceRepo.remove(log);
  }

  async summary(userId: string): Promise<AssetsSummary> {
    const [assets, maintenance] = await Promise.all([
      this.findAllAssets(userId),
      this.findAllMaintenance(userId),
    ]);

    let activeAssets = 0;
    let damagedAssets = 0;
    let totalPurchaseValue = 0;
    let totalCurrentValue = 0;

    for (const a of assets) {
      if (a.status === 'active') activeAssets += 1;
      if (a.status === 'damaged' || a.status === 'in_repair') damagedAssets += 1;
      if (a.status !== 'disposed') {
        totalPurchaseValue = money(totalPurchaseValue + Number(a.purchaseValue));
        totalCurrentValue = money(totalCurrentValue + Number(a.currentValue));
      }
    }

    const totalMaintenanceCost = money(
      maintenance.reduce((sum, m) => sum + Number(m.cost), 0),
    );

    return {
      totalAssets: assets.length,
      activeAssets,
      damagedAssets,
      totalPurchaseValue,
      totalCurrentValue,
      totalMaintenanceCost,
    };
  }

  private normalizeAsset(a: Asset): Asset {
    a.purchaseValue = Number(a.purchaseValue);
    a.currentValue = Number(a.currentValue);
    return a;
  }
}
