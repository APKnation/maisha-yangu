import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { BankrollService } from './bankroll.service.js';
import { BankrollTransaction } from './transaction.entity.js';
import { User } from '../users/user.entity.js';
import { Session } from '../sessions/session.entity.js';
import { DepositDto } from './dto/deposit.dto.js';
import { WithdrawalDto } from './dto/withdrawal.dto.js';

describe('BankrollService', () => {
  let service: BankrollService;
  let transactionRepository: Repository<BankrollTransaction>;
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
        TypeOrmModule.forFeature([BankrollTransaction, User]),
      ],
      providers: [BankrollService],
    }).compile();

    service = module.get(BankrollService);
    transactionRepository = module.get(getRepositoryToken(BankrollTransaction));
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

  const depositDto: DepositDto = {
    date: '2026-01-05',
    amount: 100,
    method: 'card',
    notes: 'Buy-in top-up',
  };
  const withdrawalDto: WithdrawalDto = {
    date: '2026-01-06',
    amount: 30,
    method: 'cash',
    notes: 'Casino withdrawal',
  };

  it('should deposit and withdraw, tracking the balance', async () => {
    await service.deposit(userId, depositDto);
    await service.withdrawal(userId, withdrawalDto);

    const balance = await service.getBalance(userId);
    expect(balance).toBe(70); // 100 - 30
  });

  it('should return totals for a date range', async () => {
    await service.deposit(userId, { ...depositDto, date: '2026-01-05', amount: 100 });
    await service.deposit(userId, { ...depositDto, date: '2026-01-07', amount: 50 });
    await service.withdrawal(userId, { ...withdrawalDto, date: '2026-01-06', amount: 30 });

    const totals = await service.getTotals(userId, '2026-01-05', '2026-01-06');
    expect(totals.deposits).toBe(100);
    expect(totals.withdrawals).toBe(30);
    expect(totals.net).toBe(70);
  });

  it('should list transactions with filters', async () => {
    await service.deposit(userId, depositDto);
    await service.withdrawal(userId, withdrawalDto);
    await service.deposit(otherUserId, depositDto);

    const all = await service.findAll(userId, { userId });
    expect(all).toHaveLength(2);

    const depositsOnly = await service.findAll(userId, {
      userId,
      type: 'deposit',
    });
    expect(depositsOnly).toHaveLength(1);
    expect(depositsOnly[0].type).toBe('deposit');
  });

  it('should enforce ownership', async () => {
    const created = await service.deposit(userId, depositDto);

    await expect(
      service.findOne(created.id, otherUserId),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      service.findOne('does-not-exist', userId),
    ).rejects.toBeInstanceOf(NotFoundException);

    await service.remove(created.id, userId);
    const count = await transactionRepository.count();
    expect(count).toBe(0);
  });
});
