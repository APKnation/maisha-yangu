var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SessionsService_1;
import { Injectable, NotFoundException, ForbiddenException, Logger, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './session.entity.js';
import { SessionResponseDto } from './dto/session-response.dto.js';
import { money } from '../common/day.js';
const emptyTotals = () => ({
    sessions: 0,
    buyIn: 0,
    closedBuyIn: 0,
    cashOut: 0,
    profit: 0,
    durationMinutes: 0,
});
let SessionsService = SessionsService_1 = class SessionsService {
    sessionRepository;
    logger = new Logger(SessionsService_1.name);
    constructor(sessionRepository) {
        this.sessionRepository = sessionRepository;
    }
    async create(userId, createSessionDto) {
        const session = this.sessionRepository.create({
            userId,
            date: createSessionDto.date,
            gameType: createSessionDto.gameType,
            stakes: createSessionDto.stakes,
            buyIn: createSessionDto.buyIn,
            cashOut: createSessionDto.cashOut ?? null,
            durationMinutes: createSessionDto.durationMinutes ?? 0,
            location: createSessionDto.location ?? null,
            notes: createSessionDto.notes ?? null,
        });
        const saved = await this.sessionRepository.save(session);
        this.logger.log(`Session created: ${saved.id} for user ${userId}`);
        return this.toResponse(saved);
    }
    async findAll(userId, filters) {
        const query = this.sessionRepository.createQueryBuilder('session');
        query.where('session.userId = :userId', { userId });
        if (filters.gameType) {
            query.andWhere('session.gameType = :gameType', {
                gameType: filters.gameType,
            });
        }
        if (filters.startDate) {
            query.andWhere('session.date >= :startDate', {
                startDate: filters.startDate,
            });
        }
        if (filters.endDate) {
            query.andWhere('session.date <= :endDate', {
                endDate: filters.endDate,
            });
        }
        query.orderBy('session.date', 'DESC').addOrderBy('session.createdAt', 'DESC');
        const sessions = await query.getMany();
        return sessions.map((s) => this.toResponse(s));
    }
    async findOne(id, userId) {
        const session = await this.sessionRepository.findOne({
            where: { id },
        });
        if (!session) {
            throw new NotFoundException(`Session with ID "${id}" not found.`);
        }
        if (session.userId !== userId) {
            throw new ForbiddenException('You do not own this session.');
        }
        return this.toResponse(session);
    }
    async update(id, userId, updateSessionDto) {
        const session = await this.sessionRepository.findOne({ where: { id } });
        if (!session) {
            throw new NotFoundException(`Session with ID "${id}" not found.`);
        }
        if (session.userId !== userId) {
            throw new ForbiddenException('You do not own this session.');
        }
        Object.assign(session, updateSessionDto, {
            cashOut: updateSessionDto.cashOut === undefined
                ? session.cashOut
                : updateSessionDto.cashOut,
        });
        const saved = await this.sessionRepository.save(session);
        this.logger.log(`Session updated: ${saved.id}`);
        return this.toResponse(saved);
    }
    async remove(id, userId) {
        const session = await this.sessionRepository.findOne({ where: { id } });
        if (!session) {
            throw new NotFoundException(`Session with ID "${id}" not found.`);
        }
        if (session.userId !== userId) {
            throw new ForbiddenException('You do not own this session.');
        }
        await this.sessionRepository.remove(session);
        this.logger.log(`Session deleted: ${id}`);
    }
    async summary(userId, startDate, endDate) {
        const query = this.sessionRepository.createQueryBuilder('session');
        query.where('session.userId = :userId', { userId });
        if (startDate) {
            query.andWhere('session.date >= :startDate', { startDate });
        }
        if (endDate)
            query.andWhere('session.date <= :endDate', { endDate });
        query.orderBy('session.date', 'ASC');
        const total = emptyTotals();
        const days = new Map();
        for (const session of await query.getMany()) {
            const day = days.get(session.date) ?? emptyTotals();
            days.set(session.date, day);
            for (const bucket of [total, day]) {
                const buyIn = Number(session.buyIn);
                bucket.sessions += 1;
                bucket.buyIn = money(bucket.buyIn + buyIn);
                bucket.durationMinutes += session.durationMinutes;
                if (session.cashOut !== null) {
                    const cashOut = Number(session.cashOut);
                    bucket.closedBuyIn = money(bucket.closedBuyIn + buyIn);
                    bucket.cashOut = money(bucket.cashOut + cashOut);
                    bucket.profit = money(bucket.profit + cashOut - buyIn);
                }
            }
        }
        return {
            ...total,
            byDate: [...days].map(([date, totals]) => ({ date, ...totals })),
        };
    }
    toResponse(session) {
        return new SessionResponseDto({
            id: session.id,
            userId: session.userId,
            date: session.date,
            gameType: session.gameType,
            stakes: session.stakes,
            buyIn: Number(session.buyIn),
            cashOut: session.cashOut === null ? null : Number(session.cashOut),
            durationMinutes: session.durationMinutes,
            location: session.location,
            notes: session.notes,
            profit: session.profit,
            createdAt: session.createdAt,
            updatedAt: session.updatedAt,
        });
    }
};
SessionsService = SessionsService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(Session)),
    __metadata("design:paramtypes", [Repository])
], SessionsService);
export { SessionsService };
//# sourceMappingURL=sessions.service.js.map