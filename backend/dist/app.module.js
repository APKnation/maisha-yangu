var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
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
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            TypeOrmModule.forRootAsync({
                useFactory: () => ({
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
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map