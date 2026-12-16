import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { TimeService, type TimeFilters } from './time.service.js';
import type {
  CreateTimeEntryDto,
  UpdateTimeEntryDto,
} from './dto/time-entry.dto.js';

@Controller()
export class TimeController {
  constructor(private readonly time: TimeService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.time.create)
  create(@Payload() data: { userId: string; dto: CreateTimeEntryDto }) {
    return this.time.create(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.time.findAll)
  findAll(@Payload() filters: TimeFilters) {
    return this.time.findAll(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.time.findOne)
  findOne(@Payload() data: { id: string; userId: string }) {
    return this.time.findOne(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.time.update)
  update(
    @Payload() data: { id: string; userId: string; dto: UpdateTimeEntryDto },
  ) {
    return this.time.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.time.remove)
  async remove(@Payload() data: { id: string; userId: string }) {
    await this.time.remove(data.id, data.userId);
    return { message: `Time entry ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.time.dailySummary)
  dailySummary(@Payload() data: { userId: string; date: string }) {
    return this.time.dailySummary(data.userId, data.date);
  }
}
