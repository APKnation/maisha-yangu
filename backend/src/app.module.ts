import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { User } from './users/user.entity.js';
import { Session } from './sessions/session.entity.js';
import { BankrollTransaction } from './bankroll/transaction.entity.js';
import { DaybookEntry } from './daybook/daybook-entry.entity.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { SessionsModule } from './sessions/sessions.module.js';
import { BankrollModule } from './bankroll/bankroll.module.js';
import { StatsModule } from './stats/stats.module.js';
import { DaybookModule } from './daybook/daybook.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: (): TypeOrmModuleOptions => ({
        type: 'postgres',
        host: process.env.DB_HOST ?? 'localhost',
        port: parseInt(process.env.DB_PORT ?? '5432', 10),
        username: process.env.DB_USERNAME ?? 'postgres',
        password: process.env.DB_PASSWORD ?? 'postgres',
        database: process.env.DB_DATABASE ?? 'pocket_tracker',
        synchronize: process.env.DB_SYNC === 'false' ? false : true,
        logging: process.env.DB_LOGGING === 'true',
        entities: [User, Session, BankrollTransaction, DaybookEntry],
        migrations: [],
        subscribers: [],
      }),
    }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at
    // https://observe.nestjs.com, then run `npx @nestjs/observe link` to write
    // your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'pocket',
    }),
    AuthModule,
    UsersModule,
    SessionsModule,
    BankrollModule,
    StatsModule,
    DaybookModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
