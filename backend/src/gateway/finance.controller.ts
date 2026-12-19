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
import { CreateFinanceRecordDto } from '../finance/dto/create-finance-record.dto.js';
import { UpdateFinanceRecordDto } from '../finance/dto/update-finance-record.dto.js';
import type {
  FinanceRecordStatus,
  FinanceRecordType,
} from '../finance/finance-record.entity.js';
import { DateRangeQuery } from './query.dto.js';
import { RealtimeService } from './realtime.service.js';

@Controller('finance')
@UseGuards(JwtAuthGuard)
export class FinanceHttpController {
  constructor(
    @Inject('FINANCE') private readonly finance: ClientProxy,
    private readonly realtime: RealtimeService,
  ) {}

  @Post()
  async create(@User() user: { id: string }, @Body() dto: CreateFinanceRecordDto) {
    const result = await call<{ id?: string }>(this.finance, PATTERNS.finance.create, {
      userId: user.id,
      dto,
    });
    this.realtime.recordCreated(user.id, 'finance', result, result?.id ?? null);
    return result;
  }

  @Get()
  findAll(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('type') type?: FinanceRecordType,
    @Query('status') status?: FinanceRecordStatus,
    @Query('category') category?: string,
  ) {
    return call(this.finance, PATTERNS.finance.findAll, {
      userId: user.id,
      type,
      status,
      category,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.finance, PATTERNS.finance.summary, {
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
    return call(this.finance, PATTERNS.finance.findOne, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  async update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFinanceRecordDto,
  ) {
    const result = await call(this.finance, PATTERNS.finance.update, {
      id,
      userId: user.id,
      dto,
    });
    this.realtime.recordUpdated(user.id, 'finance', result, id);
    return result;
  }

  @Delete(':id')
  async remove(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await call(this.finance, PATTERNS.finance.remove, {
      id,
      userId: user.id,
    });
    this.realtime.recordDeleted(user.id, 'finance', id);
  }
}
