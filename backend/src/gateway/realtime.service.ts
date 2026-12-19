/**
 * Service that HTTP controllers inject to broadcast real-time WebSocket events
 * to connected clients after data mutations.
 */
import { Injectable, Inject } from '@nestjs/common';
import { WsGateway } from './ws.gateway.js';
import { WS_EVENTS, type WsEventName } from './ws-events.js';

@Injectable()
export class RealtimeService {
  constructor(@Inject(WsGateway) private readonly gateway: WsGateway) {}

  /** Notify a specific user about a record change. */
  notifyUser(userId: string, event: WsEventName, data: unknown): void {
    this.gateway.notifyUser(userId, event, data);
  }

  /** Broadcast an event to all connected clients. */
  notifyAll(event: WsEventName, data: unknown): void {
    this.gateway.notifyAll(event, data);
  }

  /** Tell a specific user their dashboard should refresh because a module changed. */
  notifyDashboard(userId: string, module: string): void {
    this.gateway.notifyDashboard(userId, module);
  }

  /** Notify that a record was created in a module. */
  recordCreated(userId: string, module: string, data?: unknown, id?: string | null): void {
    this.gateway.notifyUser(userId, WS_EVENTS.recordCreated, { module, id, data });
    this.gateway.notifyDashboard(userId, module);
  }

  /** Notify that a record was updated in a module. */
  recordUpdated(userId: string, module: string, data?: unknown, id?: string | null): void {
    this.gateway.notifyUser(userId, WS_EVENTS.recordUpdated, { module, id, data });
    this.gateway.notifyDashboard(userId, module);
  }

  /** Notify that a record was deleted in a module. */
  recordDeleted(userId: string, module: string, id: string | null): void {
    this.gateway.notifyUser(userId, WS_EVENTS.recordDeleted, { module, id });
    this.gateway.notifyDashboard(userId, module);
  }
}
