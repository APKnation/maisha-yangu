import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly logger;
    constructor(usersService: UsersService, jwtService: JwtService);
    register(createUserDto: CreateUserDto): Promise<{
        user: UserResponseDto;
        accessToken: string;
    }>;
    login(email: string, password: string): Promise<{
        user: UserResponseDto;
        accessToken: string;
    }>;
    validateUser(email: string, password: string): Promise<UserResponseDto>;
    private signToken;
}
