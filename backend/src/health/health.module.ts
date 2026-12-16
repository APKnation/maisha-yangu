import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { HealthLog } from './health-log.entity.js';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

@Module({
  imports: [config(), ...database([HealthLog]), clients('FINANCE')],
  providers: [HealthService, { provide: APP_FILTER, useClass: RpcErrorFilter }],
  controllers: [HealthController],
})
export class HealthModule {}
