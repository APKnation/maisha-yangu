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
import { SessionsService } from './sessions.service.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionResponseDto } from './dto/session-response.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { SessionFilters } from './sessions.service.js';

@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  async create(
    @User() user: { id: string },
    @Body() createSessionDto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionsService.create(user.id, createSessionDto);
  }

  @Get()
  async findAll(
    @User() user: { id: string },
    @Query()
    filters: SessionFilters & { userId?: string },
  ): Promise<SessionResponseDto[]> {
    return this.sessionsService.findAll(user.id, {
      ...filters,
      userId: user.id,
    });
  }

  @Get(':id')
  async findOne(
    @User() user: { id: string },
    @Param('id') id: string,
  ): Promise<SessionResponseDto> {
    return this.sessionsService.findOne(id, user.id);
  }

  @Patch(':id')
  async update(
    @User() user: { id: string },
    @Param('id') id: string,
    @Body() updateSessionDto: UpdateSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionsService.update(id, user.id, updateSessionDto);
  }

  @Delete(':id')
  async remove(
    @User() user: { id: string },
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    await this.sessionsService.remove(id, user.id);
    return { message: `Session ${id} deleted.` };
  }
}
