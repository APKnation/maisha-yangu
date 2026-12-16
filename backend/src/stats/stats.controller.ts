import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { StatsService } from './stats.service.js';

@Controller()
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.stats.daily)
  daily(@Payload() data: { userId: string; date: string }) {
    return this.stats.getDailySummary(data.userId, data.date);
  }

  @MessagePattern(PATTERNS.stats.range)
  range(
    @Payload() data: { userId: string; startDate: string; endDate: string },
  ) {
    return this.stats.getRangeSummary(
      data.userId,
      data.startDate,
      data.endDate,
    );
  }

  @MessagePattern(PATTERNS.stats.overview)
  overview(
    @Payload() data: { userId: string; startDate: string; endDate: string },
  ) {
    return this.stats.getLifeOverview(
      data.userId,
      data.startDate,
      data.endDate,
    );
  }
}
