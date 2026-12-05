import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UsersService } from './users.service.js';
import { User } from './user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: Repository<User>;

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
        TypeOrmModule.forFeature([User]),
      ],
      providers: [UsersService],
    }).compile();

    service = module.get(UsersService);
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should create a user and hash the password', async () => {
    const dto: CreateUserDto = {
      email: 'alice@example.com',
      name: 'Alice',
      password: 'secret123',
    };
    const user = await service.create(dto);

    expect(user.id).toBeDefined();
    expect(user.email).toBe('alice@example.com');
    expect(user.name).toBe('Alice');

    const stored = await userRepository.findOneBy({ id: user.id });
    expect(stored).toBeDefined();
    expect(stored.password).not.toBe('secret123');
    expect(await bcrypt.compare('secret123', stored!.password)).toBe(true);
  });

  it('should throw when the email already exists', async () => {
    await service.create({
      email: 'bob@example.com',
      name: 'Bob',
      password: 'secret123',
    });
    await expect(
      service.create({
        email: 'bob@example.com',
        name: 'Bob 2',
        password: 'secret123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('should find a user by email', async () => {
    await service.create({
      email: 'carol@example.com',
      name: 'Carol',
      password: 'secret123',
    });

    const found = await service.findByEmail('carol@example.com');
    expect(found?.email).toBe('carol@example.com');

    await expect(
      service.findByEmail('nope@example.com'),
    ).resolves.toBeNull();
  });

  it('should validate passwords correctly', async () => {
    await service.create({
      email: 'dave@example.com',
      name: 'Dave',
      password: 'secret123',
    });
    const user = await service.findByEmail('dave@example.com');

    expect(await service.validatePassword('secret123', user!.password)).toBe(
      true,
    );
    expect(await service.validatePassword('wrong', user!.password)).toBe(
      false,
    );
  });
});
