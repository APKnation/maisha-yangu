import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { TransportLog } from './transport-log.entity.js';
import { TransportController } from './transport.controller.js';
import { TransportService } from './transport.service.js';

@Module({
  imports: [config(), ...database([TransportLog]), clients('FINANCE')],
  providers: [
    TransportService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [TransportController],
})
export class TransportModule {}
