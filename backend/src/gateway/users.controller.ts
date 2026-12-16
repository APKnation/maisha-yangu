import {
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Param,
  UseGuards,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import type { UserResponseDto } from '../users/dto/user-response.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersHttpController {
  constructor(@Inject('IDENTITY') private readonly identity: ClientProxy) {}

  @Get('me')
  me(@User() user: { id: string }) {
    return this.find(user.id);
  }

  @Get(':id')
  findOne(@User() user: { id: string }, @Param('id') id: string) {
    if (id !== user.id) {
      throw new ForbiddenException('You can only view your own profile.');
    }
    return this.find(id);
  }

  private find(id: string) {
    return call<UserResponseDto>(this.identity, PATTERNS.identity.findUser, {
      id,
    });
  }
}
