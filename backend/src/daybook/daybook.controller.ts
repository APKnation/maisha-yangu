import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DaybookService } from './daybook.service.js';
import { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';
import { DaybookEntryResponseDto } from './dto/daybook-entry-response.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { WeeklyInsight } from './daybook.service.js';

@Controller('daybook')
@UseGuards(JwtAuthGuard)
export class DaybookController {
  constructor(private readonly daybookService: DaybookService) {}

  @Post()
  async create(
    @User() user: { id: string },
    @Body() createDaybookEntryDto: CreateDaybookEntryDto,
  ): Promise<DaybookEntryResponseDto> {
    return this.daybookService.create(user.id, createDaybookEntryDto);
  }

  @Get()
  async findAll(
    @User() user: { id: string },
  ): Promise<DaybookEntryResponseDto[]> {
    return this.daybookService.findAll(user.id);
  }

  @Get('weekly')
  async getWeeklyInsight(
    @User() user: { id: string },
    @Query('startDate') startDate: string,
  ): Promise<WeeklyInsight> {
    if (!startDate) {
      throw new Error(
        'Query parameter "startDate" (YYYY-MM-DD) is required.',
      );
    }
    return this.daybookService.getWeeklyInsight(user.id, startDate);
  }

  @Get(':id')
  async findOne(
    @User() user: { id: string },
    @Param('id') id: string,
  ): Promise<DaybookEntryResponseDto> {
    return this.daybookService.findOne(id, user.id);
  }

  @Patch(':id')
  async update(
    @User() user: { id: string },
    @Param('id') id: string,
    @Body() updateDaybookEntryDto: UpdateDaybookEntryDto,
  ): Promise<DaybookEntryResponseDto> {
    return this.daybookService.update(id, user.id, updateDaybookEntryDto);
  }

  @Delete(':id')
  async remove(
    @User() user: { id: string },
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    await this.daybookService.remove(id, user.id);
    return { message: `Journal entry ${id} deleted.` };
  }
}
