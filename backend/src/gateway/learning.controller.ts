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
  CreateLearningLogDto,
  UpdateLearningLogDto,
} from '../learning/dto/learning-log.dto.js';
import type {
  LearningCategory,
  LearningStatus,
} from '../learning/learning-log.entity.js';
import { DateRangeQuery } from './query.dto.js';

@Controller('learning')
@UseGuards(JwtAuthGuard)
export class LearningHttpController {
  constructor(@Inject('LEARNING') private readonly learning: ClientProxy) {}

  @Post()
  create(@User() user: { id: string }, @Body() dto: CreateLearningLogDto) {
    return call(this.learning, PATTERNS.learning.create, {
      userId: user.id,
      dto,
    });
  }

  @Get()
  findAll(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('category') category?: LearningCategory,
    @Query('status') status?: LearningStatus,
  ) {
    return call(this.learning, PATTERNS.learning.findAll, {
      userId: user.id,
      category,
      status,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.learning, PATTERNS.learning.summary, {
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
    return call(this.learning, PATTERNS.learning.findOne, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLearningLogDto,
  ) {
    return call(this.learning, PATTERNS.learning.update, {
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
    return call(this.learning, PATTERNS.learning.remove, {
      id,
      userId: user.id,
    });
  }
}
