import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { FinanceRecord } from './finance-record.entity.js';
import { FinanceController } from './finance.controller.js';
import { FinanceService } from './finance.service.js';

@Module({
  imports: [config(), ...database([FinanceRecord]), clients('BANKROLL')],
  providers: [
    FinanceService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [FinanceController],
})
export class FinanceModule {}
