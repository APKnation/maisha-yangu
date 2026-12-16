import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { FinanceService, type FinanceFilters } from './finance.service.js';
import type { CreateFinanceRecordDto } from './dto/create-finance-record.dto.js';
import type { UpdateFinanceRecordDto } from './dto/update-finance-record.dto.js';

@Controller()
export class FinanceController {
  constructor(private readonly finance: FinanceService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.finance.create)
  create(@Payload() data: { userId: string; dto: CreateFinanceRecordDto }) {
    return this.finance.create(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.finance.findAll)
  findAll(@Payload() filters: FinanceFilters) {
    return this.finance.findAll(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.finance.findOne)
  findOne(@Payload() data: { id: string; userId: string }) {
    return this.finance.findOne(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.finance.update)
  update(
    @Payload() data: { id: string; userId: string; dto: UpdateFinanceRecordDto },
  ) {
    return this.finance.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.finance.remove)
  async remove(@Payload() data: { id: string; userId: string }) {
    await this.finance.remove(data.id, data.userId);
    return { message: `Finance record ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.finance.summary)
  summary(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.finance.summary(data.userId, data.startDate, data.endDate);
  }
}
