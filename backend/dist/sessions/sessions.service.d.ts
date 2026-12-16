import { Repository } from 'typeorm';
import { Session } from './session.entity.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionResponseDto } from './dto/session-response.dto.js';
export interface SessionFilters {
    userId: string;
    gameType?: 'cash' | 'tournament';
    startDate?: string;
    endDate?: string;
}
export interface SessionTotals {
    sessions: number;
    buyIn: number;
    closedBuyIn: number;
    cashOut: number;
    profit: number;
    durationMinutes: number;
}
export interface SessionSummary extends SessionTotals {
    byDate: Array<SessionTotals & {
        date: string;
    }>;
}
export declare class SessionsService {
    private readonly sessionRepository;
    private readonly logger;
    constructor(sessionRepository: Repository<Session>);
    create(userId: string, createSessionDto: CreateSessionDto): Promise<SessionResponseDto>;
    findAll(userId: string, filters: SessionFilters): Promise<SessionResponseDto[]>;
    findOne(id: string, userId: string): Promise<SessionResponseDto>;
    update(id: string, userId: string, updateSessionDto: UpdateSessionDto): Promise<SessionResponseDto>;
    remove(id: string, userId: string): Promise<void>;
    summary(userId: string, startDate?: string, endDate?: string): Promise<SessionSummary>;
    private toResponse;
}
