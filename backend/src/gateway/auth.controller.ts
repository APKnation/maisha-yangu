import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { ThrottlerGuard } from '@nestjs/throttler';
import { call, PATTERNS } from '../common/services.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginUserDto } from '../users/dto/login-user.dto.js';
import type { UserResponseDto } from '../users/dto/user-response.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';

type AuthResult = { user: UserResponseDto; accessToken: string };

@Controller('auth')
export class AuthHttpController {
  constructor(@Inject('IDENTITY') private readonly identity: ClientProxy) {}

  @Post('register')
  @UseGuards(ThrottlerGuard)
  register(@Body() dto: CreateUserDto) {
    return call<AuthResult>(this.identity, PATTERNS.identity.register, {
      ...dto,
    });
  }

  @Post('login')
  @UseGuards(ThrottlerGuard)
  login(@Body() dto: LoginUserDto) {
    return call<AuthResult>(this.identity, PATTERNS.identity.login, {
      ...dto,
    });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@User() user: { id: string }) {
    return call<UserResponseDto>(this.identity, PATTERNS.identity.findUser, {
      id: user.id,
    });
  }
}
