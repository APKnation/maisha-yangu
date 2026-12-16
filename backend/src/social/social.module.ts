import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { Contact } from './contact.entity.js';
import { SocialActivity } from './social-activity.entity.js';
import { SocialController } from './social.controller.js';
import { SocialService } from './social.service.js';

@Module({
  imports: [
    config(),
    ...database([Contact, SocialActivity]),
    clients('FINANCE'),
  ],
  providers: [SocialService, { provide: APP_FILTER, useClass: RpcErrorFilter }],
  controllers: [SocialController],
})
export class SocialModule {}
