import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { LearningLog } from './learning-log.entity.js';
import { LearningController } from './learning.controller.js';
import { LearningService } from './learning.service.js';

@Module({
  imports: [config(), ...database([LearningLog]), clients('TIME')],
  providers: [
    LearningService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [LearningController],
})
export class LearningModule {}
