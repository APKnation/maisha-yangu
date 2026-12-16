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
import { CreateSessionDto } from '../sessions/dto/create-session.dto.js';
import { UpdateSessionDto } from '../sessions/dto/update-session.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { SessionQuery } from './query.dto.js';

@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class SessionsHttpController {
  constructor(@Inject('SESSIONS') private readonly sessions: ClientProxy) {}

  @Post()
  create(@User() user: { id: string }, @Body() dto: CreateSessionDto) {
    return call(this.sessions, PATTERNS.sessions.create, {
      userId: user.id,
      dto,
    });
  }

  @Get()
  findAll(@User() user: { id: string }, @Query() query: SessionQuery) {
    return call(this.sessions, PATTERNS.sessions.findAll, {
      ...query,
      userId: user.id,
    });
  }

  @Get(':id')
  findOne(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.sessions, PATTERNS.sessions.findOne, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSessionDto,
  ) {
    return call(this.sessions, PATTERNS.sessions.update, {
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
    return call(this.sessions, PATTERNS.sessions.remove, {
      id,
      userId: user.id,
    });
  }
}
