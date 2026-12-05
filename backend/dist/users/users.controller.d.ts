import { UsersService } from './users.service.js';
import { UserResponseDto } from './dto/user-response.dto.js';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getMe(user: {
        id: string;
    }): Promise<UserResponseDto>;
    findOne(id: string): Promise<UserResponseDto>;
}
