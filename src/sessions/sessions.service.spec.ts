import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { SessionsService } from './sessions.service.js';
import { Session } from './session.entity.js';
import { User } from '../users/user.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';

describe('SessionsService', () => {
  let service: SessionsService;
  let sessionRepository: Repository<Session>;
  let userRepository: Repository<User>;
  const userId = 'user-1';
  const otherUserId = 'user-2';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [User, Session, BankrollTransaction],
          synchronize: true,
          logging: false,
        }),
        TypeOrmModule.forFeature([Session, User]),
      ],
      providers: [SessionsService],
    }).compile();

    service = module.get(SessionsService);
    sessionRepository = module.get(getRepositoryToken(Session));
    userRepository = module.get(getRepositoryToken(User));

    await userRepository.save({
      id: userId,
      email: 'user1@example.com',
      name: 'User One',
      password: 'hashed',
    } as User);
    await userRepository.save({
      id: otherUserId,
      email: 'user2@example.com',
      name: 'User Two',
      password: 'hashed',
    } as User);
  });

  const baseDto: CreateSessionDto = {
    date: '2026-01-05',
    gameType: 'cash',
    stakes: '$1/$2',
    buyIn: 100,
    cashOut: 150,
    durationMinutes: 120,
    location: 'Casino',
    notes: 'Good session',
  };

  it('should create a session and compute profit', async () => {
    const session = await service.create(userId, baseDto);

    expect(session.id).toBeDefined();
    expect(session.userId).toBe(userId);
    expect(session.profit).toBe(50); // 150 - 100
    expect(session.buyIn).toBe(100);
    expect(session.cashOut).toBe(150);
  });

  it('should treat an open session (no cashOut) as null profit', async () => {
    const session = await service.create(userId, {
      ...baseDto,
      cashOut: null,
    });
    expect(session.profit).toBeNull();
  });

  it('should list sessions for the owning user only', async () => {
    await service.create(userId, baseDto);
    await service.create(userId, { ...baseDto, date: '2026-01-06', gameType: 'tournament' });
    await service.create(otherUserId, baseDto);

    const all = await service.findAll(userId, { userId });
    expect(all).toHaveLength(2);
    expect(all.every((s) => s.userId === userId)).toBe(true);

    const cashOnly = await service.findAll(userId, {
      userId,
      gameType: 'cash',
    });
    expect(cashOnly).toHaveLength(1);

    const range = await service.findAll(userId, {
      userId,
      startDate: '2026-01-06',
      endDate: '2026-01-06',
    });
    expect(range).toHaveLength(1);
    expect(range[0].gameType).toBe('tournament');
  });

  it('should find one session by id', async () => {
    const created = await service.create(userId, baseDto);
    const found = await service.findOne(created.id, userId);
    expect(found.id).toBe(created.id);
    expect(found.date).toBe('2026-01-05');
  });

  it('should enforce ownership on findOne', async () => {
    const created = await service.create(userId, baseDto);

    await expect(
      service.findOne(created.id, otherUserId),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      service.findOne('does-not-exist', userId),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should update a session and recompute profit', async () => {
    const created = await service.create(userId, {
      ...baseDto,
      cashOut: null,
    });
    const updateDto: UpdateSessionDto = { cashOut: 200, durationMinutes: 180 };
    const updated = await service.update(created.id, userId, updateDto);

    expect(updated.cashOut).toBe(200);
    expect(updated.durationMinutes).toBe(180);
    expect(updated.profit).toBe(100); // 200 - 100
  });

  it('should remove a session', async () => {
    const created = await service.create(userId, baseDto);
    await service.remove(created.id, userId);

    await expect(
      service.findOne(created.id, userId),
    ).rejects.toBeInstanceOf(NotFoundException);

    const count = await sessionRepository.count();
    expect(count).toBe(0);
  });
});
