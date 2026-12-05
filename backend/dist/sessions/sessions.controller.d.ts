import { SessionsService } from './sessions.service.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionResponseDto } from './dto/session-response.dto.js';
import { SessionFilters } from './sessions.service.js';
export declare class SessionsController {
    private readonly sessionsService;
    constructor(sessionsService: SessionsService);
    create(user: {
        id: string;
    }, createSessionDto: CreateSessionDto): Promise<SessionResponseDto>;
    findAll(user: {
        id: string;
    }, filters: SessionFilters & {
        userId?: string;
    }): Promise<SessionResponseDto[]>;
    findOne(user: {
        id: string;
    }, id: string): Promise<SessionResponseDto>;
    update(user: {
        id: string;
    }, id: string, updateSessionDto: UpdateSessionDto): Promise<SessionResponseDto>;
    remove(user: {
        id: string;
    }, id: string): Promise<{
        message: string;
    }>;
}
