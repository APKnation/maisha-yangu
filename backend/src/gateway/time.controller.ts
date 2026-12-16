import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import {
  CreateTimeEntryDto,
  UpdateTimeEntryDto,
} from '../time/dto/time-entry.dto.js';
import type { TimeCategory } from '../time/time-entry.entity.js';
import { DateRangeQuery, DayQuery } from './query.dto.js';

@Controller('time')
@UseGuards(JwtAuthGuard)
export class TimeHttpController {
  constructor(@Inject('TIME') private readonly time: ClientProxy) {}

  @Post()
  create(@User() user: { id: string }, @Body() dto: CreateTimeEntryDto) {
    return call(this.time, PATTERNS.time.create, { userId: user.id, dto });
  }

  @Get()
  findAll(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('category') category?: TimeCategory,
  ) {
    return call(this.time, PATTERNS.time.findAll, {
      userId: user.id,
      category,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('daily-summary')
  dailySummary(@User() user: { id: string }, @Query() query: DayQuery) {
    return call(this.time, PATTERNS.time.dailySummary, {
      userId: user.id,
      date: query.date,
    });
  }

  @Get(':id')
  findOne(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.time, PATTERNS.time.findOne, { id, userId: user.id });
  }

  @Patch(':id')
  update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTimeEntryDto,
  ) {
    return call(this.time, PATTERNS.time.update, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete(':id')
  remove(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.time, PATTERNS.time.remove, { id, userId: user.id });
  }
}
