import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import {
  CreateAssetDto,
  CreateAssetMaintenanceDto,
  UpdateAssetDto,
} from '../assets/dto/assets.dto.js';
import type { AssetCategory, AssetStatus } from '../assets/asset.entity.js';

@Controller('assets')
@UseGuards(JwtAuthGuard)
export class AssetsHttpController {
  constructor(@Inject('ASSETS') private readonly assets: ClientProxy) {}

  @Post()
  createAsset(@User() user: { id: string }, @Body() dto: CreateAssetDto) {
    return call(this.assets, PATTERNS.assets.createAsset, {
      userId: user.id,
      dto,
    });
  }

  @Get()
  findAllAssets(
    @User() user: { id: string },
    @Query('category') category?: AssetCategory,
    @Query('status') status?: AssetStatus,
  ) {
    return call(this.assets, PATTERNS.assets.findAllAssets, {
      userId: user.id,
      category,
      status,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }) {
    return call(this.assets, PATTERNS.assets.summary, { userId: user.id });
  }

  @Post('maintenance')
  createMaintenance(
    @User() user: { id: string },
    @Body() dto: CreateAssetMaintenanceDto,
  ) {
    return call(this.assets, PATTERNS.assets.createMaintenance, {
      userId: user.id,
      dto,
    });
  }

  @Get('maintenance')
  findAllMaintenance(
    @User() user: { id: string },
    @Query('assetId') assetId?: string,
  ) {
    return call(this.assets, PATTERNS.assets.findAllMaintenance, {
      userId: user.id,
      assetId,
    });
  }

  @Patch('maintenance/:id')
  updateMaintenance(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateAssetMaintenanceDto,
  ) {
    return call(this.assets, PATTERNS.assets.updateMaintenance, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete('maintenance/:id')
  removeMaintenance(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.assets, PATTERNS.assets.removeMaintenance, {
      id,
      userId: user.id,
    });
  }

  @Get(':id')
  findOneAsset(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.assets, PATTERNS.assets.findOneAsset, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  updateAsset(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAssetDto,
  ) {
    return call(this.assets, PATTERNS.assets.updateAsset, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete(':id')
  removeAsset(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.assets, PATTERNS.assets.removeAsset, {
      id,
      userId: user.id,
    });
  }
}
