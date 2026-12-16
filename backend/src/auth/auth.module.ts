import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { config, jwtSecret } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { UsersController } from '../users/users.controller.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';

/** Identity service: owns the `users` table and issues access tokens. */
@Module({
  imports: [
    config(),
    ...database([User]),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: jwtSecret(),
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  controllers: [AuthController, UsersController],
  providers: [
    AuthService,
    UsersService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
})
export class AuthModule {}
