import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StatsService } from './stats.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { DailySummary, RangeSummary } from './stats.service.js';

@Controller('stats')
@UseGuards(JwtAuthGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('daily')
  async getDailySummary(
    @User() user: { id: string },
    @Query('date') date: string,
  ): Promise<DailySummary> {
    if (!date) {
      throw new Error('Query parameter "date" (YYYY-MM-DD) is required.');
    }
    return this.statsService.getDailySummary(user.id, date);
  }

  @Get('range')
  async getRangeSummary(
    @User() user: { id: string },
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ): Promise<RangeSummary> {
    if (!startDate || !endDate) {
      throw new Error(
        'Query parameters "startDate" and "endDate" (YYYY-MM-DD) are required.',
      );
    }
    return this.statsService.getRangeSummary(user.id, startDate, endDate);
  }
}
