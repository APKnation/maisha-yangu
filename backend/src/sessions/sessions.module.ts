import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { SessionsService } from './sessions.service.js';
import { SessionsController } from './sessions.controller.js';
import { Session } from './session.entity.js';

/** Sessions service: owns the `poker_sessions` table. */
@Module({
  imports: [config(), ...database([Session])],
  providers: [
    SessionsService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [SessionsController],
})
export class SessionsModule {}
