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
  CreateHealthLogDto,
  UpdateHealthLogDto,
} from '../health/dto/health-log.dto.js';
import type { HealthCategory } from '../health/health-log.entity.js';
import { DateRangeQuery } from './query.dto.js';

@Controller('health-logs')
@UseGuards(JwtAuthGuard)
export class HealthLogsHttpController {
  constructor(@Inject('HEALTH') private readonly health: ClientProxy) {}

  @Post()
  create(@User() user: { id: string }, @Body() dto: CreateHealthLogDto) {
    return call(this.health, PATTERNS.health.create, {
      userId: user.id,
      dto,
    });
  }

  @Get()
  findAll(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('category') category?: HealthCategory,
  ) {
    return call(this.health, PATTERNS.health.findAll, {
      userId: user.id,
      category,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.health, PATTERNS.health.summary, {
      userId: user.id,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get(':id')
  findOne(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.health, PATTERNS.health.findOne, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHealthLogDto,
  ) {
    return call(this.health, PATTERNS.health.update, {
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
    return call(this.health, PATTERNS.health.remove, {
      id,
      userId: user.id,
    });
  }
}
