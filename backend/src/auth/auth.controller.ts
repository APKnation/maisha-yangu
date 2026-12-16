import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { AuthService } from './auth.service.js';
import type { CreateUserDto } from '../users/dto/create-user.dto.js';
import type { LoginUserDto } from '../users/dto/login-user.dto.js';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern(PATTERNS.identity.register)
  register(@Payload() dto: CreateUserDto) {
    return this.authService.register(dto);
  }

  @MessagePattern(PATTERNS.identity.login)
  login(@Payload() dto: LoginUserDto) {
    return this.authService.login(dto.email, dto.password);
  }
}
