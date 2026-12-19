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
  CreateHouseholdItemDto,
  UpdateHouseholdItemDto,
} from '../household/dto/household-item.dto.js';
import {
  CreateHouseholdLogDto,
  UpdateHouseholdLogDto,
} from '../household/dto/household-log.dto.js';
import type { StockStatus } from '../household/household-item.entity.js';
import type { HouseholdLogCategory } from '../household/household-log.entity.js';
import { DateRangeQuery } from './query.dto.js';
import { RealtimeService } from './realtime.service.js';

@Controller('household')
@UseGuards(JwtAuthGuard)
export class HouseholdHttpController {
  constructor(
    @Inject('HOUSEHOLD') private readonly household: ClientProxy,
    private readonly realtime: RealtimeService,
  ) {}

  @Post('items')
  async createItem(
    @User() user: { id: string },
    @Body() dto: CreateHouseholdItemDto,
  ) {
    const result = await call<{ id?: string }>(this.household, PATTERNS.household.createItem, {
      userId: user.id,
      dto,
    });
    this.realtime.recordCreated(user.id, 'household', result, result?.id ?? null);
    return result;
  }

  @Get('items')
  findAllItems(
    @User() user: { id: string },
    @Query('status') status?: StockStatus,
  ) {
    return call(this.household, PATTERNS.household.findAllItems, {
      userId: user.id,
      status,
    });
  }

  @Patch('items/:id')
  async updateItem(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHouseholdItemDto,
  ) {
    const result = await call(this.household, PATTERNS.household.updateItem, {
      id,
      userId: user.id,
      dto,
    });
    this.realtime.recordUpdated(user.id, 'household', result, id);
    return result;
  }

  @Delete('items/:id')
  async removeItem(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await call(this.household, PATTERNS.household.removeItem, {
      id,
      userId: user.id,
    });
    this.realtime.recordDeleted(user.id, 'household', id);
  }

  @Post('logs')
  async createLog(@User() user: { id: string }, @Body() dto: CreateHouseholdLogDto) {
    const result = await call<{ id?: string }>(this.household, PATTERNS.household.createLog, {
      userId: user.id,
      dto,
    });
    this.realtime.recordCreated(user.id, 'household', result, result?.id ?? null);
    return result;
  }

  @Get('logs')
  findAllLogs(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('category') category?: HouseholdLogCategory,
  ) {
    return call(this.household, PATTERNS.household.findAllLogs, {
      userId: user.id,
      category,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.household, PATTERNS.household.summary, {
      userId: user.id,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('logs/:id')
  findOneLog(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.household, PATTERNS.household.findOneLog, {
      id,
      userId: user.id,
    });
  }

  @Patch('logs/:id')
  async updateLog(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHouseholdLogDto,
  ) {
    const result = await call(this.household, PATTERNS.household.updateLog, {
      id,
      userId: user.id,
      dto,
    });
    this.realtime.recordUpdated(user.id, 'household', result, id);
    return result;
  }

  @Delete('logs/:id')
  async removeLog(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await call(this.household, PATTERNS.household.removeLog, {
      id,
      userId: user.id,
    });
    this.realtime.recordDeleted(user.id, 'household', id);
  }
}
