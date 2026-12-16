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
import { CreateDaybookEntryDto } from '../daybook/dto/create-daybook-entry.dto.js';
import { UpdateDaybookEntryDto } from '../daybook/dto/update-daybook-entry.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { WeekQuery } from './query.dto.js';

@Controller('daybook')
@UseGuards(JwtAuthGuard)
export class DaybookHttpController {
  constructor(@Inject('JOURNAL') private readonly journal: ClientProxy) {}

  @Post()
  create(@User() user: { id: string }, @Body() dto: CreateDaybookEntryDto) {
    return call(this.journal, PATTERNS.journal.create, {
      userId: user.id,
      dto,
    });
  }

  @Get()
  findAll(@User() user: { id: string }) {
    return call(this.journal, PATTERNS.journal.findAll, { userId: user.id });
  }

  @Get('weekly')
  weekly(@User() user: { id: string }, @Query() query: WeekQuery) {
    return call(this.journal, PATTERNS.journal.weekly, {
      userId: user.id,
      startDate: query.startDate,
    });
  }

  @Get(':id')
  findOne(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.journal, PATTERNS.journal.findOne, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDaybookEntryDto,
  ) {
    return call(this.journal, PATTERNS.journal.update, {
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
    return call(this.journal, PATTERNS.journal.remove, {
      id,
      userId: user.id,
    });
  }
}
