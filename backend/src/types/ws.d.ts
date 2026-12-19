declare module 'ws' {
  export class WebSocket {
    static readonly OPEN: number;
    readonly readyState: number;
    send(data: string): void;
    close(code?: number, reason?: string): void;
    addEventListener(
      type: 'close',
      listener: (event: unknown) => void,
    ): void;
  }

  export class Server {
    readonly clients: Set<WebSocket>;
  }
}
