import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StatsService } from './stats.service.js';
import { User } from '../users/user.entity.js';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';

describe('StatsService', () => {
  let service: StatsService;
  let sessionRepository: Repository<Session>;
  let transactionRepository: Repository<BankrollTransaction>;
  let userRepository: Repository<User>;
  const userId = 'user-1';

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
        TypeOrmModule.forFeature([Session, BankrollTransaction, User]),
      ],
      providers: [StatsService],
    }).compile();

    service = module.get(StatsService);
    sessionRepository = module.get(getRepositoryToken(Session));
    transactionRepository = module.get(getRepositoryToken(BankrollTransaction));
    userRepository = module.get(getRepositoryToken(User));

    await userRepository.save({
      id: userId,
      email: 'user1@example.com',
      name: 'User One',
      password: 'hashed',
    } as User);
  });

  beforeEach(async () => {
    // Seed two sessions for 2026-01-05 (one closed, one open) and bankroll moves.
    await sessionRepository.save({
      userId,
      date: '2026-01-05',
      gameType: 'cash',
      stakes: '$1/$2',
      buyIn: 100,
      cashOut: 150,
      durationMinutes: 120,
    } as Session);
    await sessionRepository.save({
      userId,
      date: '2026-01-05',
      gameType: 'tournament',
      stakes: '$50 MTT',
      buyIn: 50,
      cashOut: null,
      durationMinutes: 300,
    } as Session);
    await sessionRepository.save({
      userId,
      date: '2026-01-06',
      gameType: 'cash',
      stakes: '$1/$2',
      buyIn: 100,
      cashOut: 80,
      durationMinutes: 90,
    } as Session);

    await transactionRepository.save({
      userId,
      type: 'deposit',
      amount: 200,
      date: '2026-01-05',
      method: 'card',
      notes: null,
    } as BankrollTransaction);
    await transactionRepository.save({
      userId,
      type: 'withdrawal',
      amount: 40,
      date: '2026-01-05',
      method: 'cash',
      notes: null,
    } as BankrollTransaction);
  });

  it('should return a daily summary', async () => {
    const summary = await service.getDailySummary(userId, '2026-01-05');

    expect(summary.date).toBe('2026-01-05');
    expect(summary.sessions).toBe(2);
    expect(summary.buyIn).toBe(150); // 100 + 50
    expect(summary.cashOut).toBe(150); // only the closed session
    expect(summary.profit).toBe(50); // 150 - 100 (closed only)
    expect(summary.durationMinutes).toBe(420); // 120 + 300
    expect(summary.deposits).toBe(200);
    expect(summary.withdrawals).toBe(40);
    expect(summary.netBankroll).toBe(160); // 200 - 40
  });

  it('should return a range summary', async () => {
    const summary = await service.getRangeSummary(
      userId,
      '2026-01-05',
      '2026-01-06',
    );

    expect(summary.sessions).toBe(3);
    expect(summary.buyIn).toBe(250); // 100 + 50 + 100
    expect(summary.cashOut).toBe(230); // 150 + 80
    expect(summary.profit).toBe(30); // 50 + (80 - 100)
    expect(summary.durationHours).toBe(8.5); // (120 + 300 + 90) / 60
    expect(summary.deposits).toBe(200);
    expect(summary.withdrawals).toBe(40);
    expect(summary.netBankroll).toBe(160);
  });
});
