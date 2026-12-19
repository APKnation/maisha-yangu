import { Injectable, Inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subject } from 'rxjs';
import { API_URL } from '../api.config';
import { AuthService } from './auth.service';

export interface RealtimeMessage {
  event: string;
  data: unknown;
  timestamp?: string;
}

@Injectable({ providedIn: 'root' })
export class RealtimeService {
  readonly connected = signal(false);
  private readonly messages = new Subject<RealtimeMessage>();
  private socket?: WebSocket;
  private reconnectTimer?: ReturnType<typeof setTimeout>;
  private reconnectDelay = 1000;
  private stopped = true;

  constructor(
    @Inject(PLATFORM_ID) private readonly platformId: object,
    private readonly auth: AuthService,
  ) {}

  connect(): void {
    if (!isPlatformBrowser(this.platformId) || !this.auth.getToken() || !this.stopped) return;
    this.stopped = false;
    this.open();
  }

  disconnect(): void {
    this.stopped = true;
    this.connected.set(false);
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = undefined;
    this.socket?.close(1000, 'Client disconnected');
    this.socket = undefined;
  }

  subscribeToMessages(next: (message: RealtimeMessage) => void) {
    return this.messages.subscribe(next);
  }

  private open(): void {
    const token = this.auth.getToken();
    if (!token || this.stopped) return;
    const base = new URL(API_URL);
    base.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:';
    base.pathname = '/realtime';
    base.search = new URLSearchParams({ token }).toString();
    const socket = new WebSocket(base.toString());
    this.socket = socket;

    socket.onopen = () => {
      this.connected.set(true);
      this.reconnectDelay = 1000;
    };
    socket.onmessage = ({ data }) => {
      try {
        this.messages.next(JSON.parse(String(data)) as RealtimeMessage);
      } catch {
        // Ignore malformed frames and keep the connection alive.
      }
    };
    socket.onclose = () => {
      if (this.socket === socket) this.socket = undefined;
      this.connected.set(false);
      if (!this.stopped) {
        this.reconnectTimer = setTimeout(() => this.open(), this.reconnectDelay);
        this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30_000);
      }
    };
    socket.onerror = () => socket.close();
  }
}
