import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { AssetsService, type AssetFilters } from './assets.service.js';
import type {
  CreateAssetDto,
  CreateAssetMaintenanceDto,
  UpdateAssetDto,
} from './dto/assets.dto.js';

@Controller()
export class AssetsController {
  constructor(private readonly assets: AssetsService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.assets.createAsset)
  createAsset(@Payload() data: { userId: string; dto: CreateAssetDto }) {
    return this.assets.createAsset(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.assets.findAllAssets)
  findAllAssets(@Payload() filters: AssetFilters) {
    return this.assets.findAllAssets(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.assets.findOneAsset)
  findOneAsset(@Payload() data: { id: string; userId: string }) {
    return this.assets.findOneAsset(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.assets.updateAsset)
  updateAsset(
    @Payload() data: { id: string; userId: string; dto: UpdateAssetDto },
  ) {
    return this.assets.updateAsset(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.assets.removeAsset)
  async removeAsset(@Payload() data: { id: string; userId: string }) {
    await this.assets.removeAsset(data.id, data.userId);
    return { message: `Asset ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.assets.createMaintenance)
  createMaintenance(
    @Payload() data: { userId: string; dto: CreateAssetMaintenanceDto },
  ) {
    return this.assets.createMaintenance(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.assets.findAllMaintenance)
  findAllMaintenance(
    @Payload() data: { userId: string; assetId?: string },
  ) {
    return this.assets.findAllMaintenance(data.userId, data.assetId);
  }

  @MessagePattern(PATTERNS.assets.updateMaintenance)
  updateMaintenance(
    @Payload()
    data: {
      id: string;
      userId: string;
      dto: Partial<CreateAssetMaintenanceDto>;
    },
  ) {
    return this.assets.updateMaintenance(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.assets.removeMaintenance)
  async removeMaintenance(@Payload() data: { id: string; userId: string }) {
    await this.assets.removeMaintenance(data.id, data.userId);
    return { message: `Asset maintenance ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.assets.summary)
  summary(@Payload() data: { userId: string }) {
    return this.assets.summary(data.userId);
  }
}
