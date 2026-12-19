var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { config } from './common/config.js';
import { clients } from './common/services.js';
import { JwtAuthStrategy } from './auth/strategies/jwt.strategy.js';
import { AuthHttpController } from './gateway/auth.controller.js';
import { UsersHttpController } from './gateway/users.controller.js';
import { SessionsHttpController } from './gateway/sessions.controller.js';
import { BankrollHttpController } from './gateway/bankroll.controller.js';
import { DaybookHttpController } from './gateway/daybook.controller.js';
import { StatsHttpController } from './gateway/stats.controller.js';
import { HealthController } from './gateway/health.controller.js';
import { FinanceHttpController } from './gateway/finance.controller.js';
import { HouseholdHttpController } from './gateway/household.controller.js';
import { HealthLogsHttpController } from './gateway/health-logs.controller.js';
import { TransportHttpController } from './gateway/transport.controller.js';
import { BusinessHttpController } from './gateway/business.controller.js';
import { LearningHttpController } from './gateway/learning.controller.js';
import { SocialHttpController } from './gateway/social.controller.js';
import { AssetsHttpController } from './gateway/assets.controller.js';
import { TimeHttpController } from './gateway/time.controller.js';
import { GoalsHttpController } from './gateway/goals.controller.js';
import { WsModule } from './gateway/ws.module.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            config(),
            PassportModule,
            ThrottlerModule.forRoot([{ ttl: 60_000, limit: 20 }]),
            clients('IDENTITY', 'SESSIONS', 'BANKROLL', 'JOURNAL', 'STATS', 'FINANCE', 'HOUSEHOLD', 'HEALTH', 'TRANSPORT', 'BUSINESS', 'LEARNING', 'SOCIAL', 'ASSETS', 'TIME', 'GOALS'),
            WsModule,
            ObserveModule.forRoot({
                appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
                appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
                serviceId: 'pocket',
            }),
        ],
        controllers: [
            AppController,
            HealthController,
            AuthHttpController,
            UsersHttpController,
            SessionsHttpController,
            BankrollHttpController,
            DaybookHttpController,
            StatsHttpController,
            FinanceHttpController,
            HouseholdHttpController,
            HealthLogsHttpController,
            TransportHttpController,
            BusinessHttpController,
            LearningHttpController,
            SocialHttpController,
            AssetsHttpController,
            TimeHttpController,
            GoalsHttpController,
        ],
        providers: [AppService, JwtAuthStrategy],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map