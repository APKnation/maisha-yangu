import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { Client } from './client.entity.js';
import { Project } from './project.entity.js';
import { BusinessActivity } from './business-activity.entity.js';
import { BusinessController } from './business.controller.js';
import { BusinessService } from './business.service.js';

@Module({
  imports: [
    config(),
    ...database([Client, Project, BusinessActivity]),
    clients('FINANCE', 'TIME'),
  ],
  providers: [
    BusinessService,
    { provide: APP_FILTER, useClass: RpcErrorFilter },
  ],
  controllers: [BusinessController],
})
export class BusinessModule {}
