import { AuthService } from './auth.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginUserDto } from '../users/dto/login-user.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
interface LoggedInUser {
    id: string;
    email: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(createUserDto: CreateUserDto): Promise<{
        user: UserResponseDto;
        accessToken: string;
    }>;
    login(_loginUserDto: LoginUserDto, user: LoggedInUser): Promise<{
        user: UserResponseDto;
        accessToken: string;
    }>;
    me(user: LoggedInUser): Promise<UserResponseDto>;
}
export {};
