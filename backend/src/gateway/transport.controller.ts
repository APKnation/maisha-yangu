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
  CreateTransportLogDto,
  UpdateTransportLogDto,
} from '../transport/dto/transport-log.dto.js';
import type {
  TransportCategory,
  VehicleType,
} from '../transport/transport-log.entity.js';
import { DateRangeQuery } from './query.dto.js';

@Controller('transport')
@UseGuards(JwtAuthGuard)
export class TransportHttpController {
  constructor(@Inject('TRANSPORT') private readonly transport: ClientProxy) {}

  @Post()
  create(@User() user: { id: string }, @Body() dto: CreateTransportLogDto) {
    return call(this.transport, PATTERNS.transport.create, {
      userId: user.id,
      dto,
    });
  }

  @Get()
  findAll(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('category') category?: TransportCategory,
    @Query('vehicleType') vehicleType?: VehicleType,
  ) {
    return call(this.transport, PATTERNS.transport.findAll, {
      userId: user.id,
      category,
      vehicleType,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.transport, PATTERNS.transport.summary, {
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
    return call(this.transport, PATTERNS.transport.findOne, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTransportLogDto,
  ) {
    return call(this.transport, PATTERNS.transport.update, {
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
    return call(this.transport, PATTERNS.transport.remove, {
      id,
      userId: user.id,
    });
  }
}
