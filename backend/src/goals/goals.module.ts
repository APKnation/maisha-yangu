import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { Goal } from './goal.entity.js';
import { DevelopmentReflection } from './development-reflection.entity.js';
import { GoalsController } from './goals.controller.js';
import { GoalsService } from './goals.service.js';

@Module({
  imports: [config(), ...database([Goal, DevelopmentReflection])],
  providers: [GoalsService, { provide: APP_FILTER, useClass: RpcErrorFilter }],
  controllers: [GoalsController],
})
export class GoalsModule {}
