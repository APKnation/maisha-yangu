import { Module } from '@nestjs/common';
import { WsGateway } from './ws.gateway.js';
import { RealtimeService } from './realtime.service.js';

@Module({
  providers: [WsGateway, RealtimeService],
  exports: [RealtimeService],
})
export class WsModule {}
