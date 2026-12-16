/** Boots the gateway with all five services, each on its own in-memory DB. */
import { Test } from '@nestjs/testing';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import type { MicroserviceOptions } from '@nestjs/microservices';
import type { INestApplication, Type } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import { serviceAddress, SERVICES } from '../src/common/services.js';
import type { ServiceName } from '../src/common/services.js';
import { AuthModule } from '../src/auth/auth.module.js';
import { SessionsModule } from '../src/sessions/sessions.module.js';
import { BankrollModule } from '../src/bankroll/bankroll.module.js';
import { DaybookModule } from '../src/daybook/daybook.module.js';
import { StatsModule } from '../src/stats/stats.module.js';
import { FinanceModule } from '../src/finance/finance.module.js';
import { HouseholdModule } from '../src/household/household.module.js';
import { HealthModule } from '../src/health/health.module.js';
import { TransportModule } from '../src/transport/transport.module.js';
import { BusinessModule } from '../src/business/business.module.js';
import { LearningModule } from '../src/learning/learning.module.js';
import { SocialModule } from '../src/social/social.module.js';
import { AssetsModule } from '../src/assets/assets.module.js';
import { TimeModule } from '../src/time/time.module.js';
import { GoalsModule } from '../src/goals/goals.module.js';

process.env.DB_TYPE = 'sqlite';
process.env.SQLITE_DB = ':memory:';
// Keep clear of a development stack that may be running.
for (const [name, port] of Object.entries(SERVICES)) {
  process.env[`${name}_PORT`] = String(port + 10_000);
}

const modules: Record<ServiceName, Type> = {
  IDENTITY: AuthModule,
  SESSIONS: SessionsModule,
  BANKROLL: BankrollModule,
  JOURNAL: DaybookModule,
  STATS: StatsModule,
  FINANCE: FinanceModule,
  HOUSEHOLD: HouseholdModule,
  HEALTH: HealthModule,
  TRANSPORT: TransportModule,
  BUSINESS: BusinessModule,
  LEARNING: LearningModule,
  SOCIAL: SocialModule,
  ASSETS: AssetsModule,
  TIME: TimeModule,
  GOALS: GoalsModule,
};

export async function createTestApp(without: ServiceName[] = []) {
  const services = await Promise.all(
    (Object.keys(modules) as ServiceName[])
      .filter((name) => !without.includes(name))
      .map(async (name) => {
        const service =
          await NestFactory.createMicroservice<MicroserviceOptions>(
            modules[name],
            {
              transport: Transport.TCP,
              options: serviceAddress(name),
              logger: false,
              abortOnError: false,
            },
          );
        await service.listen();
        return service;
      }),
  );

  const gateway = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app: INestApplication<App> = gateway.createNestApplication();
  configureApp(app);
  await app.init();

  const closeGateway = app.close.bind(app);
  app.close = async () => {
    await closeGateway();
    await Promise.all(services.map((service) => service.close()));
  };
  return app;
}
