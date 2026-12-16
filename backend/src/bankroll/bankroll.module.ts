import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { BankrollService } from './bankroll.service.js';
import { BankrollController } from './bankroll.controller.js';
import { BankrollTransaction } from './transaction.entity.js';

/** Bankroll service: owns cash movements; asks the sessions service for results. */
@Module({
  imports: [config(), ...database([BankrollTransaction]), clients('SESSIONS')],
  providers: [
    BankrollService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [BankrollController],
})
export class BankrollModule {}
