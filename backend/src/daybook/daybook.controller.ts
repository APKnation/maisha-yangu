import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import type { SessionSummary } from '../sessions/sessions.service.js';
import { DaybookService } from './daybook.service.js';
import type { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import type { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';

type Owned = { userId: string; id: string };

@Controller()
export class DaybookController {
  constructor(
    private readonly daybook: DaybookService,
    @Inject('SESSIONS') private readonly sessions: ClientProxy,
  ) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.journal.create)
  create(@Payload() data: { userId: string; dto: CreateDaybookEntryDto }) {
    return this.daybook.create(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.journal.findAll)
  findAll(@Payload() { userId }: { userId: string }) {
    return this.daybook.findAll(userId);
  }

  @MessagePattern(PATTERNS.journal.findOne)
  findOne(@Payload() { id, userId }: Owned) {
    return this.daybook.findOne(id, userId);
  }

  @MessagePattern(PATTERNS.journal.update)
  update(@Payload() data: Owned & { dto: UpdateDaybookEntryDto }) {
    return this.daybook.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.journal.remove)
  async remove(@Payload() { id, userId }: Owned) {
    await this.daybook.remove(id, userId);
    return { message: `Journal entry ${id} deleted.` };
  }

  /** Mood for each day next to what was played. Still works if sessions is down. */
  @MessagePattern(PATTERNS.journal.weekly)
  async weekly(@Payload() data: { userId: string; startDate: string }) {
    const week = await this.daybook.getWeeklyInsight(
      data.userId,
      data.startDate,
    );
    const played = await call<SessionSummary>(
      this.sessions,
      PATTERNS.sessions.summary,
      { userId: data.userId, startDate: week.startDate, endDate: week.endDate },
    ).catch(() => null);
    const byDate = new Map(played?.byDate.map((d) => [d.date, d]));
    return {
      ...week,
      sessionProfit: played?.profit ?? null,
      daily: week.daily.map((day) => ({
        ...day,
        sessions: played ? (byDate.get(day.date)?.sessions ?? 0) : null,
        profit: byDate.get(day.date)?.profit ?? null,
      })),
    };
  }
}
