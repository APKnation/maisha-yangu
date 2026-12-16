import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './session.entity.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionResponseDto } from './dto/session-response.dto.js';
import { money } from '../common/day.js';

export interface SessionFilters {
  userId: string;
  gameType?: 'cash' | 'tournament';
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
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
  byDate: Array<SessionTotals & { date: string }>;
}

const emptyTotals = (): SessionTotals => ({
  sessions: 0,
  buyIn: 0,
  closedBuyIn: 0,
  cashOut: 0,
  profit: 0,
  durationMinutes: 0,
});

@Injectable()
export class SessionsService {
  private readonly logger = new Logger(SessionsService.name);

  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
  ) {}

  async create(
    userId: string,
    createSessionDto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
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

  async findAll(userId: string, filters: SessionFilters): Promise<SessionResponseDto[]> {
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

  async findOne(id: string, userId: string): Promise<SessionResponseDto> {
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

  async update(
    id: string,
    userId: string,
    updateSessionDto: UpdateSessionDto,
  ): Promise<SessionResponseDto> {
    const session = await this.sessionRepository.findOne({ where: { id } });
    if (!session) {
      throw new NotFoundException(`Session with ID "${id}" not found.`);
    }
    if (session.userId !== userId) {
      throw new ForbiddenException('You do not own this session.');
    }

    // An explicit `cashOut: null` re-opens the session; omitting it keeps the value.
    Object.assign(session, updateSessionDto, {
      cashOut:
        updateSessionDto.cashOut === undefined
          ? session.cashOut
          : updateSessionDto.cashOut,
    });
    const saved = await this.sessionRepository.save(session);
    this.logger.log(`Session updated: ${saved.id}`);

    return this.toResponse(saved);
  }

  async remove(id: string, userId: string): Promise<void> {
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

  /** Totals used by the bankroll, journal and stats services. */
  async summary(
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<SessionSummary> {
    const query = this.sessionRepository.createQueryBuilder('session');
    query.where('session.userId = :userId', { userId });
    if (startDate) {
      query.andWhere('session.date >= :startDate', { startDate });
    }
    if (endDate) query.andWhere('session.date <= :endDate', { endDate });
    query.orderBy('session.date', 'ASC');

    const total: SessionTotals = emptyTotals();
    const days = new Map<string, SessionTotals>();
    for (const session of await query.getMany()) {
      const day = days.get(session.date) ?? emptyTotals();
      days.set(session.date, day);
      for (const bucket of [total, day]) {
        const buyIn = Number(session.buyIn);
        bucket.sessions += 1;
        bucket.buyIn = money(bucket.buyIn + buyIn);
        bucket.durationMinutes += session.durationMinutes;
        // Open sessions have no result yet.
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

  private toResponse(session: Session): SessionResponseDto {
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
}
