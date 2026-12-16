import { AuthService } from './auth.service.js';
import type { CreateUserDto } from '../users/dto/create-user.dto.js';
import type { LoginUserDto } from '../users/dto/login-user.dto.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: CreateUserDto): Promise<{
        user: import("../users/dto/user-response.dto.js").UserResponseDto;
        accessToken: string;
    }>;
    login(dto: LoginUserDto): Promise<{
        user: import("../users/dto/user-response.dto.js").UserResponseDto;
        accessToken: string;
    }>;
}
