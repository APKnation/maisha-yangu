import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { HouseholdItem } from './household-item.entity.js';
import { HouseholdLog } from './household-log.entity.js';
import { HouseholdController } from './household.controller.js';
import { HouseholdService } from './household.service.js';

@Module({
  imports: [
    config(),
    ...database([HouseholdItem, HouseholdLog]),
    clients('FINANCE'),
  ],
  providers: [
    HouseholdService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [HouseholdController],
})
export class HouseholdModule {}
