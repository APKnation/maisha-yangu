var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { config } from '../common/config.js';
import { RpcErrorFilter } from '../common/rpc-exception.filter.js';
import { clients } from '../common/services.js';
import { StatsService } from './stats.service.js';
import { StatsController } from './stats.controller.js';
let StatsModule = class StatsModule {
};
StatsModule = __decorate([
    Module({
        imports: [
            config(),
            clients('SESSIONS', 'BANKROLL', 'JOURNAL', 'FINANCE', 'HOUSEHOLD', 'HEALTH', 'TRANSPORT', 'BUSINESS', 'LEARNING', 'SOCIAL', 'ASSETS', 'TIME', 'GOALS'),
        ],
        providers: [StatsService, { provide: APP_FILTER, useClass: RpcErrorFilter }],
        controllers: [StatsController],
    })
], StatsModule);
export { StatsModule };
//# sourceMappingURL=stats.module.js.map