import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { LearningService, type LearningFilters } from './learning.service.js';
import type {
  CreateLearningLogDto,
  UpdateLearningLogDto,
} from './dto/learning-log.dto.js';

@Controller()
export class LearningController {
  constructor(private readonly learning: LearningService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.learning.create)
  create(@Payload() data: { userId: string; dto: CreateLearningLogDto }) {
    return this.learning.create(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.learning.findAll)
  findAll(@Payload() filters: LearningFilters) {
    return this.learning.findAll(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.learning.findOne)
  findOne(@Payload() data: { id: string; userId: string }) {
    return this.learning.findOne(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.learning.update)
  update(
    @Payload() data: { id: string; userId: string; dto: UpdateLearningLogDto },
  ) {
    return this.learning.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.learning.remove)
  async remove(@Payload() data: { id: string; userId: string }) {
    await this.learning.remove(data.id, data.userId);
    return { message: `Learning log ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.learning.summary)
  summary(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.learning.summary(data.userId, data.startDate, data.endDate);
  }
}
