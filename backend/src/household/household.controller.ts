import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import type { StockStatus } from './household-item.entity.js';
import {
  HouseholdService,
  type HouseholdLogFilters,
} from './household.service.js';
import type {
  CreateHouseholdItemDto,
  UpdateHouseholdItemDto,
} from './dto/household-item.dto.js';
import type {
  CreateHouseholdLogDto,
  UpdateHouseholdLogDto,
} from './dto/household-log.dto.js';

@Controller()
export class HouseholdController {
  constructor(private readonly household: HouseholdService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.household.createItem)
  createItem(
    @Payload() data: { userId: string; dto: CreateHouseholdItemDto },
  ) {
    return this.household.createItem(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.household.findAllItems)
  findAllItems(
    @Payload() data: { userId: string; status?: StockStatus },
  ) {
    return this.household.findAllItems(data.userId, data.status);
  }

  @MessagePattern(PATTERNS.household.updateItem)
  updateItem(
    @Payload() data: { id: string; userId: string; dto: UpdateHouseholdItemDto },
  ) {
    return this.household.updateItem(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.household.removeItem)
  async removeItem(@Payload() data: { id: string; userId: string }) {
    await this.household.removeItem(data.id, data.userId);
    return { message: `Household item ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.household.createLog)
  createLog(@Payload() data: { userId: string; dto: CreateHouseholdLogDto }) {
    return this.household.createLog(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.household.findAllLogs)
  findAllLogs(@Payload() filters: HouseholdLogFilters) {
    return this.household.findAllLogs(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.household.findOneLog)
  findOneLog(@Payload() data: { id: string; userId: string }) {
    return this.household.findOneLog(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.household.updateLog)
  updateLog(
    @Payload() data: { id: string; userId: string; dto: UpdateHouseholdLogDto },
  ) {
    return this.household.updateLog(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.household.removeLog)
  async removeLog(@Payload() data: { id: string; userId: string }) {
    await this.household.removeLog(data.id, data.userId);
    return { message: `Household log ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.household.summary)
  summary(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.household.summary(data.userId, data.startDate, data.endDate);
  }
}
