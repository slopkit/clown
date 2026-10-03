import type { ChatSource, ChatDecode } from "./source.js";
import { defaultDecode } from "./source.js";

export function webSocketSource(options: {
  url: string;
  protocols?: string | string[];
  decode?: ChatDecode;
  WebSocketImpl?: typeof WebSocket;
  reconnectMs?: number;
  heartbeatMs?: number;
  staleMs?: number;
  pingFrame?: unknown;
  pongTypes?: string[];
}): ChatSource {
  const decode = options.decode ?? defaultDecode;
  const Impl = options.WebSocketImpl ?? WebSocket;
  const reconnectMs = options.reconnectMs;
  const heartbeatMs = options.heartbeatMs;
  const staleMs = options.staleMs;
  const pingFrame = options.pingFrame ?? { type: "ping" };
  const pongTypes = options.pongTypes ?? [];

  return (handlers) => {
    let disposed = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let staleTimer: ReturnType<typeof setTimeout> | null = null;

    const clearTimers = () => {
      if (reconnectTimer !== null) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (heartbeatTimer !== null) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
      if (staleTimer !== null) {
        clearTimeout(staleTimer);
        staleTimer = null;
      }
    };

    const armStale = (current: WebSocket) => {
      if (staleMs === undefined) return;
      if (staleTimer !== null) clearTimeout(staleTimer);
      staleTimer = setTimeout(() => {
        staleTimer = null;
        if (disposed || socket !== current) return;
        socket = null;
        current.close();
        connect();
      }, staleMs);
    };

    function connect(): void {
      if (disposed) return;
      clearTimers();
      handlers.onStatus("connecting");
      const current = new Impl(options.url, options.protocols);
      socket = current;

      current.onopen = () => {
        if (disposed || socket !== current) return;
        handlers.onStatus("open");
        if (heartbeatMs !== undefined) {
          heartbeatTimer = setInterval(() => {
            if (disposed || socket !== current) return;
            current.send(JSON.stringify(pingFrame));
          }, heartbeatMs);
        }
        armStale(current);
      };

      current.onmessage = (event) => {
        if (disposed || socket !== current) return;
        armStale(current);
        const raw = (event as MessageEvent).data;
        let value: unknown = raw;
        let isJson = false;
        if (typeof raw === "string") {
          try {
            value = JSON.parse(raw);
            isJson = true;
          } catch {
            value = raw;
          }
        }
        const type =
          isJson && value && typeof value === "object"
            ? (value as { type?: unknown }).type
            : undefined;
        if (typeof type === "string" && pongTypes.includes(type)) return;
        const next = decode(raw);
        if (next !== undefined) handlers.onUpdate(next);
      };

      current.onerror = (error) => {
        if (disposed || socket !== current) return;
        handlers.onStatus("error");
        handlers.onError?.(error);
      };

      current.onclose = () => {
        if (disposed || socket !== current) return;
        socket = null;
        handlers.onStatus("closed");
        if (heartbeatTimer !== null) {
          clearInterval(heartbeatTimer);
          heartbeatTimer = null;
        }
        if (staleTimer !== null) {
          clearTimeout(staleTimer);
          staleTimer = null;
        }
        if (reconnectMs !== undefined) {
          reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            connect();
          }, reconnectMs);
        }
      };
    }

    connect();

    return () => {
      disposed = true;
      clearTimers();
      socket?.close();
    };
  };
}
