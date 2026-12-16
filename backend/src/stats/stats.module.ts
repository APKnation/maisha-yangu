import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { StatsService } from './stats.service.js';
import { StatsController } from './stats.controller.js';

/** Stats service: owns no data; composes the other services' answers. */
@Module({
  imports: [
    config(),
    clients(
      'SESSIONS',
      'BANKROLL',
      'JOURNAL',
      'FINANCE',
      'HOUSEHOLD',
      'HEALTH',
      'TRANSPORT',
      'BUSINESS',
      'LEARNING',
      'SOCIAL',
      'ASSETS',
      'TIME',
      'GOALS',
    ),
  ],
  providers: [StatsService, { provide: APP_FILTER, useClass: RpcErrorFilter }],
  controllers: [StatsController],
})
export class StatsModule {}
