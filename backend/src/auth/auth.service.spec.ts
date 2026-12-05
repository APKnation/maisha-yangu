import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/user.entity.js';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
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
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: '7d' },
        }),
      ],
      providers: [AuthService, UsersService],
    }).compile();

    service = module.get(AuthService);
    jwtService = module.get(JwtService);
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should register a user and return a signed access token', async () => {
    const result = await service.register({
      email: 'eve@example.com',
      name: 'Eve',
      password: 'secret123',
    });

    expect(result.accessToken).toBeDefined();
    expect(result.user.email).toBe('eve@example.com');
    expect(result.user.id).toBeDefined();

    const payload = jwtService.decode(result.accessToken) as {
      sub: string;
      email: string;
    };
    expect(payload.sub).toBe(result.user.id);
    expect(payload.email).toBe('eve@example.com');

    const stored = await userRepository.findOneBy({ id: result.user.id });
    expect(stored).toBeDefined();
    expect(stored!.password).not.toBe('secret123');
  });

  it('should reject a duplicate email on register', async () => {
    await service.register({
      email: 'frank@example.com',
      name: 'Frank',
      password: 'secret123',
    });
    await expect(
      service.register({
        email: 'frank@example.com',
        name: 'Frank 2',
        password: 'secret123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('should log in with correct credentials', async () => {
    await service.register({
      email: 'grace@example.com',
      name: 'Grace',
      password: 'secret123',
    });

    const result = await service.login('grace@example.com', 'secret123');
    expect(result.accessToken).toBeDefined();
    expect(result.user.email).toBe('grace@example.com');
  });

  it('should reject wrong password and unknown user', async () => {
    await service.register({
      email: 'heidi@example.com',
      name: 'Heidi',
      password: 'secret123',
    });

    await expect(
      service.login('heidi@example.com', 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      service.login('unknown@example.com', 'secret123'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
