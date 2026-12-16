import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { HealthService, type HealthFilters } from './health.service.js';
import type {
  CreateHealthLogDto,
  UpdateHealthLogDto,
} from './dto/health-log.dto.js';

@Controller()
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.health.create)
  create(@Payload() data: { userId: string; dto: CreateHealthLogDto }) {
    return this.health.create(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.health.findAll)
  findAll(@Payload() filters: HealthFilters) {
    return this.health.findAll(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.health.findOne)
  findOne(@Payload() data: { id: string; userId: string }) {
    return this.health.findOne(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.health.update)
  update(
    @Payload() data: { id: string; userId: string; dto: UpdateHealthLogDto },
  ) {
    return this.health.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.health.remove)
  async remove(@Payload() data: { id: string; userId: string }) {
    await this.health.remove(data.id, data.userId);
    return { message: `Health log ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.health.summary)
  summary(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.health.summary(data.userId, data.startDate, data.endDate);
  }
}
