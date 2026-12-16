/** Service registry, message patterns and the RPC client helper shared by all services. */
import { HttpException, ServiceUnavailableException } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import type { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

export const SERVICES = {
  IDENTITY: 4001,
  SESSIONS: 4002,
  BANKROLL: 4003,
  JOURNAL: 4004,
  STATS: 4005,
} as const;

export type ServiceName = keyof typeof SERVICES;

/** Reads `<NAME>_HOST` / `<NAME>_PORT`, defaulting to loopback. */
export function serviceAddress(name: ServiceName) {
  return {
    host: process.env[`${name}_HOST`] ?? '127.0.0.1',
    port: Number(process.env[`${name}_PORT`] ?? SERVICES[name]),
  };
}

export function clients(...names: ServiceName[]) {
  return ClientsModule.registerAsync(
    names.map((name) => ({
      name,
      useFactory: () => ({
        transport: Transport.TCP as const,
        options: serviceAddress(name),
      }),
    })),
  );
}

export const PATTERNS = {
  ping: 'ping',
  identity: {
    register: 'identity.register',
    login: 'identity.login',
    findUser: 'identity.findUser',
  },
  sessions: {
    create: 'sessions.create',
    findAll: 'sessions.findAll',
    findOne: 'sessions.findOne',
    update: 'sessions.update',
    remove: 'sessions.remove',
    summary: 'sessions.summary',
  },
  bankroll: {
    deposit: 'bankroll.deposit',
    withdrawal: 'bankroll.withdrawal',
    findAll: 'bankroll.findAll',
    balance: 'bankroll.balance',
    totals: 'bankroll.totals',
    remove: 'bankroll.remove',
  },
  journal: {
    create: 'journal.create',
    findAll: 'journal.findAll',
    findOne: 'journal.findOne',
    update: 'journal.update',
    remove: 'journal.remove',
    weekly: 'journal.weekly',
  },
  stats: {
    daily: 'stats.daily',
    range: 'stats.range',
  },
} as const;

/** Request/response over RPC. Remote HTTP errors are re-thrown with their status. */
export async function call<T>(
  client: ClientProxy,
  pattern: string,
  data: object = {},
): Promise<T> {
  try {
    const ms = Number(process.env.RPC_TIMEOUT_MS ?? 5000);
    return await firstValueFrom(
      client.send<T>(pattern, data).pipe(timeout(ms)),
    );
  } catch (error) {
    const remote = error as { status?: unknown; message?: string | string[] };
    if (typeof remote?.status === 'number') {
      throw new HttpException(
        { statusCode: remote.status, message: remote.message },
        remote.status,
      );
    }
    throw new ServiceUnavailableException(
      'A required service is unavailable. Please try again.',
    );
  }
}
