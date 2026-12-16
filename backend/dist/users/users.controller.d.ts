import { UsersService } from './users.service.js';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    ping(): string;
    findOne({ id }: {
        id: string;
    }): Promise<import("./dto/user-response.dto.js").UserResponseDto>;
}
