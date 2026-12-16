import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { SessionsService } from './sessions.service.js';
import type { SessionFilters } from './sessions.service.js';
import type { CreateSessionDto } from './dto/create-session.dto.js';
import type { UpdateSessionDto } from './dto/update-session.dto.js';

type Owned = { userId: string; id: string };

@Controller()
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.sessions.create)
  create(@Payload() data: { userId: string; dto: CreateSessionDto }) {
    return this.sessions.create(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.sessions.findAll)
  findAll(@Payload() filters: SessionFilters) {
    return this.sessions.findAll(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.sessions.findOne)
  findOne(@Payload() { id, userId }: Owned) {
    return this.sessions.findOne(id, userId);
  }

  @MessagePattern(PATTERNS.sessions.update)
  update(@Payload() data: Owned & { dto: UpdateSessionDto }) {
    return this.sessions.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.sessions.remove)
  async remove(@Payload() { id, userId }: Owned) {
    await this.sessions.remove(id, userId);
    return { message: `Session ${id} deleted.` };
  }

  @MessagePattern(PATTERNS.sessions.summary)
  summary(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.sessions.summary(data.userId, data.startDate, data.endDate);
  }
}
