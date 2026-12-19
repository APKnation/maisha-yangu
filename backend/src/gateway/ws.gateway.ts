/**
 * WebSocket gateway for real-time data display across all pages and the dashboard.
 *
 * Authenticates connections via JWT (passed as a `token` query param), tracks which
 * sockets belong to which user, and provides `notifyUser` / `notifyAll` methods that
 * HTTP controllers call after mutations so connected clients can refresh their views.
 */
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { WebSocket } from 'ws';
import type { Server } from 'ws';
import jsonwebtoken from 'jsonwebtoken';
import { jwtSecret } from '../common/config.js';
import {
  WS_EVENTS,
  type WsEventName,
  type WsMessage,
} from './ws-events.js';

@WebSocketGateway({ path: '/realtime' })
export class WsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WsGateway.name);
  /** userId -> set of that user's open WebSocket connections. */
  private readonly userSockets = new Map<string, Set<WebSocket>>();

  handleConnection(client: WebSocket, request?: { url?: string }): void {
    const token = this.extractToken(request?.url ?? '');
    if (!token) {
      this.logger.warn('WebSocket connection rejected: no token');
      client.close(1008, 'Authentication required');
      return;
    }

    let userId: string;
    try {
      const payload = jsonwebtoken.verify(token, jwtSecret()) as { sub: string };
      userId = payload.sub;
    } catch {
      this.logger.warn('WebSocket connection rejected: invalid token');
      client.close(1008, 'Invalid token');
      return;
    }

    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)!.add(client);

    // Clean up this socket from the map when it closes for any reason.
    client.addEventListener('close', () => this.removeSocket(userId, client));

    this.logger.log(`WebSocket user ${userId} connected (${this.userSockets.size} users)`);
  }

  @SubscribeMessage('ping')
  handlePing(): WsMessage {
    return this.buildMessage(WS_EVENTS.pong, { ok: true });
  }

  handleDisconnect(client: WebSocket): void {
    // Remove from whatever user bucket it was in.
    for (const [userId, sockets] of this.userSockets.entries()) {
      if (sockets.delete(client) && sockets.size === 0) {
        this.userSockets.delete(userId);
      }
    }
    this.logger.log(`WebSocket client disconnected (${this.userSockets.size} users)`);
  }

  /**
   * Send an event to all sockets belonging to a specific user.
   */
  notifyUser(userId: string, event: WsEventName, data: unknown): void {
    const sockets = this.userSockets.get(userId);
    if (!sockets?.size) return;
    const message = JSON.stringify(this.buildMessage(event, data, userId));
    for (const socket of sockets) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(message);
      }
    }
  }

  /**
   * Broadcast an event to every connected client.
   */
  notifyAll(event: WsEventName, data: unknown): void {
    const message = JSON.stringify(this.buildMessage(event, data));
    for (const client of this.server.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  }

  /** Convenience: tell a specific user that their dashboard data may have changed. */
  notifyDashboard(userId: string, module: string): void {
    this.notifyUser(userId, WS_EVENTS.dashboardUpdate, { module });
  }

  private removeSocket(userId: string, client: WebSocket): void {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      sockets.delete(client);
      if (sockets.size === 0) this.userSockets.delete(userId);
    }
  }

  private extractToken(url: string): string | null {
    const match = url.match(/[?&]token=([^&]+)/);
    if (!match) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return null;
    }
  }

  private buildMessage(event: WsEventName, data: unknown, userId?: string): WsMessage {
    return { event, data, userId, timestamp: new Date().toISOString() };
  }
}
