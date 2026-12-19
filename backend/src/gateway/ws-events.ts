/** WebSocket event names broadcast to connected clients for real-time data display. */
export const WS_EVENTS = {
  /** Any record created anywhere (payload includes module + record). */
  recordCreated: 'record.created',
  /** Any record updated anywhere (payload includes module + record). */
  recordUpdated: 'record.updated',
  /** Any record deleted anywhere (payload includes module + id). */
  recordDeleted: 'record.deleted',
  /** Broadcast when any dashboard-relevant data changes; clients refresh their views. */
  dashboardUpdate: 'dashboard.update',
  /** Server-to-client acknowledgement of a client ping. */
  pong: 'pong',
} as const;

export type WsEventName = (typeof WS_EVENTS)[keyof typeof WS_EVENTS];

/** Envelope for every WebSocket message sent to clients. */
export interface WsMessage<T = unknown> {
  event: WsEventName;
  data: T;
  userId?: string;
  timestamp: string;
}

/** Payload included with record.* events so the frontend knows what to refresh. */
export interface WsRecordPayload {
  /** The module the change happened in (e.g. 'finance', 'bankroll', 'health'). */
  module: string;
  /** The id of the affected record (when available). */
  id?: string | null;
  /** The affected record data (create/update). */
  data?: unknown;
}
