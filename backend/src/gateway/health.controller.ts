import { Controller, Get, Inject, Res } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type { ClientProxy } from '@nestjs/microservices';
import type { Response } from 'express';
import { call, PATTERNS, SERVICES } from '../common/services.js';

/** 200 when every service answers, 503 otherwise. */
@Controller('health')
export class HealthController {
  constructor(@Inject(ModuleRef) private readonly moduleRef: ModuleRef) {}

  @Get()
  async check(@Res({ passthrough: true }) response: Response) {
    const entries = await Promise.all(
      Object.keys(SERVICES).map(async (name) => {
        const client = this.moduleRef.get<ClientProxy>(name, { strict: false });
        const up = await call(client, PATTERNS.ping).then(
          () => true,
          () => false,
        );
        return [name.toLowerCase(), up ? 'up' : 'down'] as const;
      }),
    );
    const healthy = entries.every(([, state]) => state === 'up');
    if (!healthy) response.status(503);
    return {
      status: healthy ? 'ok' : 'degraded',
      services: Object.fromEntries(entries),
    };
  }
}
