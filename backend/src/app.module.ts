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

export const { ObserveModule, ObserveInstrument } = createObserveModule();

/** API gateway: the only HTTP entry point. Holds no data of its own. */
@Module({
  imports: [
    config(),
    PassportModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 20 }]),
    clients('IDENTITY', 'SESSIONS', 'BANKROLL', 'JOURNAL', 'STATS'),
    // Run `npx @nestjs/observe link` to write your key pair into .env.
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
  ],
  providers: [AppService, JwtAuthStrategy],
})
export class AppModule {}
