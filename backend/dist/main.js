import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';
import { configureApp } from './configure-app.js';
import { WsAdapter } from '@nestjs/platform-ws';
async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        instrument: ObserveInstrument,
    });
    configureApp(app);
    app.useWebSocketAdapter(new WsAdapter(app));
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    new Logger('GATEWAY').log(`API listening on http://localhost:${port}`);
    new Logger('GATEWAY').log(`WebSocket namespace /realtime listening on ws://localhost:${port}`);
}
await bootstrap();
//# sourceMappingURL=main.js.map