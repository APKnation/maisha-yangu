import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { database } from '../common/database.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { Asset } from './asset.entity.js';
import { AssetMaintenance } from './asset-maintenance.entity.js';
import { AssetsController } from './assets.controller.js';
import { AssetsService } from './assets.service.js';

@Module({
  imports: [
    config(),
    ...database([Asset, AssetMaintenance]),
    clients('FINANCE'),
  ],
  providers: [AssetsService, { provide: APP_FILTER, useClass: RpcErrorFilter }],
  controllers: [AssetsController],
})
export class AssetsModule {}
