import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { DaybookService } from './daybook.service.js';
import { DaybookController } from './daybook.controller.js';
import { DaybookEntry } from './daybook-entry.entity.js';

/** Journal service: owns `daybook_entries`; enriches weeks with session results. */
@Module({
  imports: [config(), ...database([DaybookEntry]), clients('SESSIONS')],
  providers: [
    DaybookService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [DaybookController],
})
export class DaybookModule {}
