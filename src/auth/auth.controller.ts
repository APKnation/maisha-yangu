import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginUserDto } from '../users/dto/login-user.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { User } from './decorators/user.decorator.js';

interface LoggedInUser {
  id: string;
  email: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() createUserDto: CreateUserDto,
  ): Promise<{ user: UserResponseDto; accessToken: string }> {
    return this.authService.register(createUserDto);
  }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  async login(
    @Body() _loginUserDto: LoginUserDto,
    @User() user: LoggedInUser,
  ): Promise<{ user: UserResponseDto; accessToken: string }> {
    return this.authService.login(user.email, _loginUserDto.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@User() user: LoggedInUser): Promise<UserResponseDto> {
    return new UserResponseDto({
      id: user.id,
      email: user.email,
      name: '',
      createdAt: new Date(),
    });
  }
}
