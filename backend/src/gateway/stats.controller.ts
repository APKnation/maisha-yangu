import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { DayQuery, RequiredRangeQuery } from './query.dto.js';

@Controller('stats')
@UseGuards(JwtAuthGuard)
export class StatsHttpController {
  constructor(@Inject('STATS') private readonly stats: ClientProxy) {}

  @Get('daily')
  daily(@User() user: { id: string }, @Query() query: DayQuery) {
    return call(this.stats, PATTERNS.stats.daily, {
      userId: user.id,
      date: query.date,
    });
  }

  @Get('range')
  range(@User() user: { id: string }, @Query() query: RequiredRangeQuery) {
    return call(this.stats, PATTERNS.stats.range, {
      userId: user.id,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('overview')
  overview(@User() user: { id: string }, @Query() query: RequiredRangeQuery) {
    return call(this.stats, PATTERNS.stats.overview, {
      userId: user.id,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }
}
