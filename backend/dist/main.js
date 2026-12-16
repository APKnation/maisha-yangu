import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';
import { configureApp } from './configure-app.js';
async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        instrument: ObserveInstrument,
    });
    configureApp(app);
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    new Logger('GATEWAY').log(`API listening on http://localhost:${port}`);
}
await bootstrap();
//# sourceMappingURL=main.js.map