import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import {
  TransportService,
  type TransportFilters,
} from './transport.service.js';
import type {
  CreateTransportLogDto,
  UpdateTransportLogDto,
} from './dto/transport-log.dto.js';

@Controller()
export class TransportController {
  constructor(private readonly transport: TransportService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.transport.create)
  create(@Payload() data: { userId: string; dto: CreateTransportLogDto }) {
    return this.transport.create(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.transport.findAll)
  findAll(@Payload() filters: TransportFilters) {
    return this.transport.findAll(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.transport.findOne)
  findOne(@Payload() data: { id: string; userId: string }) {
    return this.transport.findOne(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.transport.update)
  update(
    @Payload()
    data: { id: string; userId: string; dto: UpdateTransportLogDto },
  ) {
    return this.transport.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.transport.remove)
  async remove(@Payload() data: { id: string; userId: string }) {
    await this.transport.remove(data.id, data.userId);
    return { message: `Transport log ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.transport.summary)
  summary(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.transport.summary(data.userId, data.startDate, data.endDate);
  }
}
