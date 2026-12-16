import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { TimeEntry } from './time-entry.entity.js';
import { TimeController } from './time.controller.js';
import { TimeService } from './time.service.js';

@Module({
  imports: [config(), ...database([TimeEntry])],
  providers: [TimeService, { provide: APP_FILTER, useClass: RpcErrorFilter }],
  controllers: [TimeController],
})
export class TimeModule {}
