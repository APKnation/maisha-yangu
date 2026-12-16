import { SessionsService } from './sessions.service.js';
import type { SessionFilters } from './sessions.service.js';
import type { CreateSessionDto } from './dto/create-session.dto.js';
import type { UpdateSessionDto } from './dto/update-session.dto.js';
type Owned = {
    userId: string;
    id: string;
};
export declare class SessionsController {
    private readonly sessions;
    constructor(sessions: SessionsService);
    ping(): string;
    create(data: {
        userId: string;
        dto: CreateSessionDto;
    }): Promise<import("./dto/session-response.dto.js").SessionResponseDto>;
    findAll(filters: SessionFilters): Promise<import("./dto/session-response.dto.js").SessionResponseDto[]>;
    findOne({ id, userId }: Owned): Promise<import("./dto/session-response.dto.js").SessionResponseDto>;
    update(data: Owned & {
        dto: UpdateSessionDto;
    }): Promise<import("./dto/session-response.dto.js").SessionResponseDto>;
    remove({ id, userId }: Owned): Promise<{
        message: string;
    }>;
    summary(data: {
        userId: string;
        startDate?: string;
        endDate?: string;
    }): Promise<import("./sessions.service.js").SessionSummary>;
}
export {};
