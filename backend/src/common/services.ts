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
  FINANCE: 4006,
  HOUSEHOLD: 4007,
  HEALTH: 4008,
  TRANSPORT: 4009,
  BUSINESS: 4010,
  LEARNING: 4011,
  SOCIAL: 4012,
  ASSETS: 4013,
  TIME: 4014,
  GOALS: 4015,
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
    update: 'bankroll.update',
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
    overview: 'stats.overview',
  },
  finance: {
    create: 'finance.create',
    findAll: 'finance.findAll',
    findOne: 'finance.findOne',
    update: 'finance.update',
    remove: 'finance.remove',
    summary: 'finance.summary',
  },
  household: {
    createItem: 'household.createItem',
    findAllItems: 'household.findAllItems',
    updateItem: 'household.updateItem',
    removeItem: 'household.removeItem',
    createLog: 'household.createLog',
    findAllLogs: 'household.findAllLogs',
    findOneLog: 'household.findOneLog',
    updateLog: 'household.updateLog',
    removeLog: 'household.removeLog',
    summary: 'household.summary',
  },
  health: {
    create: 'health.create',
    findAll: 'health.findAll',
    findOne: 'health.findOne',
    update: 'health.update',
    remove: 'health.remove',
    summary: 'health.summary',
  },
  transport: {
    create: 'transport.create',
    findAll: 'transport.findAll',
    findOne: 'transport.findOne',
    update: 'transport.update',
    remove: 'transport.remove',
    summary: 'transport.summary',
  },
  business: {
    createClient: 'business.createClient',
    findAllClients: 'business.findAllClients',
    updateClient: 'business.updateClient',
    removeClient: 'business.removeClient',
    createProject: 'business.createProject',
    findAllProjects: 'business.findAllProjects',
    updateProject: 'business.updateProject',
    removeProject: 'business.removeProject',
    createActivity: 'business.createActivity',
    findAllActivities: 'business.findAllActivities',
    findOneActivity: 'business.findOneActivity',
    updateActivity: 'business.updateActivity',
    removeActivity: 'business.removeActivity',
    profitLoss: 'business.profitLoss',
  },
  learning: {
    create: 'learning.create',
    findAll: 'learning.findAll',
    findOne: 'learning.findOne',
    update: 'learning.update',
    remove: 'learning.remove',
    summary: 'learning.summary',
  },
  social: {
    createContact: 'social.createContact',
    findAllContacts: 'social.findAllContacts',
    updateContact: 'social.updateContact',
    removeContact: 'social.removeContact',
    createActivity: 'social.createActivity',
    findAllActivities: 'social.findAllActivities',
    findOneActivity: 'social.findOneActivity',
    updateActivity: 'social.updateActivity',
    removeActivity: 'social.removeActivity',
    summary: 'social.summary',
  },
  assets: {
    createAsset: 'assets.createAsset',
    findAllAssets: 'assets.findAllAssets',
    findOneAsset: 'assets.findOneAsset',
    updateAsset: 'assets.updateAsset',
    removeAsset: 'assets.removeAsset',
    createMaintenance: 'assets.createMaintenance',
    findAllMaintenance: 'assets.findAllMaintenance',
    updateMaintenance: 'assets.updateMaintenance',
    removeMaintenance: 'assets.removeMaintenance',
    summary: 'assets.summary',
  },
  time: {
    create: 'time.create',
    findAll: 'time.findAll',
    findOne: 'time.findOne',
    update: 'time.update',
    remove: 'time.remove',
    dailySummary: 'time.dailySummary',
  },
  goals: {
    createGoal: 'goals.createGoal',
    findAllGoals: 'goals.findAllGoals',
    findOneGoal: 'goals.findOneGoal',
    updateGoal: 'goals.updateGoal',
    removeGoal: 'goals.removeGoal',
    createReflection: 'goals.createReflection',
    findAllReflections: 'goals.findAllReflections',
    updateReflection: 'goals.updateReflection',
    removeReflection: 'goals.removeReflection',
    summary: 'goals.summary',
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
