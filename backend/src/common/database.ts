import { TypeOrmModule } from '@nestjs/typeorm';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { Type } from '@nestjs/common';

/**
 * Each service registers only the entities it owns, so no service can reach
 * another service's tables. `DB_TYPE=sqlite` is used by the test suite.
 */
export function database(entities: Type[]) {
  return [
    TypeOrmModule.forRootAsync({
      useFactory: (): TypeOrmModuleOptions => {
        const shared = {
          entities,
          synchronize: process.env.DB_SYNC !== 'false',
          logging: process.env.DB_LOGGING === 'true',
        };
        if (process.env.DB_TYPE === 'sqlite') {
          return {
            ...shared,
            type: 'better-sqlite3',
            database: process.env.SQLITE_DB ?? 'pocket.sqlite',
          };
        }
        return {
          ...shared,
          type: 'postgres',
          host: process.env.DB_HOST ?? 'localhost',
          port: parseInt(process.env.DB_PORT ?? '5432', 10),
          username: process.env.DB_USERNAME ?? 'postgres',
          password: process.env.DB_PASSWORD ?? 'postgres',
          database: process.env.DB_DATABASE ?? 'pocket_tracker',
        };
      },
    }),
    TypeOrmModule.forFeature(entities),
  ];
}
