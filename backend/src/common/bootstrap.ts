import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import type { Type } from '@nestjs/common';
import { Transport } from '@nestjs/microservices';
import type { MicroserviceOptions } from '@nestjs/microservices';
import { serviceAddress } from './services.js';
import type { ServiceName } from './services.js';

export async function createService(name: ServiceName, module: Type) {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(module, {
    transport: Transport.TCP,
    options: serviceAddress(name),
  });
  app.enableShutdownHooks();
  await app.listen();
  const { host, port } = serviceAddress(name);
  new Logger(name).log(`Listening on ${host}:${port}`);
  return app;
}
