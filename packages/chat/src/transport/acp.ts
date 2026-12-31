import type { ChatSource, ChatSourceHandlers } from "./source.ts";

export type AcpChatOptions = {
  /** WebSocket URL of the ACP endpoint. */
  url: string;
  /** Session id to `session/load`; omit to `session/new`. */
  sessionId?: string;
  /** The absolute working directory ACP asks for; defaults to `/`. */
  cwd?: string;
  /** Sent as `_meta` with `session/new`, for what a server adds to ACP. */
  meta?: Record<string, unknown>;
  WebSocketImpl?: typeof WebSocket;
  clientName?: string;
  clientVersion?: string;
};

export type AcpPromptResult = { stopReason: string; turnId?: string };

export type AcpChat = {
  /** Receive stream: `session/update` notifications become `onUpdate`. */
  source: ChatSource;
  prompt(text: string): Promise<AcpPromptResult>;
  cancel(): Promise<void>;
  close(): void;
  readonly sessionId: string | undefined;
};

type Rpc = {
  jsonrpc?: string;
  id?: number | null;
  method?: string;
  params?: { update?: unknown; options?: Array<{ optionId: string; kind?: string }> };
  result?: {
    protocolVersion?: unknown;
    sessionId?: unknown;
    stopReason?: unknown;
    _meta?: { turnId?: unknown };
  };
  error?: { message?: string };
};

function selectPermissionOption(
  options: Array<{ optionId: string; kind?: string }>,
): { optionId: string } | undefined {
  return (
    options.find((o) => o.kind === "allow_once" || o.kind === "allow_always") ??
    options.find((o) => o.kind === "reject_once" || o.kind === "reject_always")
  );
}

/**
 * Agent Client Protocol over a WebSocket, as a chat source.
 *
 * On connect it runs `initialize`, then `session/load` (or `session/new`), forwards
 * `session/update` notifications, auto-answers `session/request_permission`,
 * and exposes `prompt`/`cancel` for the host to drive the turn. A browser can
 * only authenticate the socket with a same-origin cookie or in the URL.
 */
export function acpChat(options: AcpChatOptions): AcpChat {
  const Impl = options.WebSocketImpl ?? WebSocket;
  let socket: WebSocket | null = null;
  let handlers: ChatSourceHandlers | null = null;
  let disposed = false;
  let nextId = 1;
  let sessionId = options.sessionId;
  type Waiter = {
    socket: WebSocket;
    resolve: (message: Rpc) => void;
    reject: (error: unknown) => void;
  };
  const pending = new Map<number, Waiter>();

  let ready: Promise<string> = Promise.resolve("");

  const send = (message: unknown): void => {
    socket?.send(JSON.stringify(message));
  };

  const request = (method: string, params: unknown): Promise<Rpc> => {
    const current = socket;
    // CLOSING or CLOSED: `send` would drop the message without an error.
    if (!current || current.readyState >= 2) return Promise.reject(new Error("ACP socket closed"));
    const id = nextId++;
    return new Promise<Rpc>((resolve, reject) => {
      pending.set(id, { socket: current, resolve, reject });
      send({ jsonrpc: "2.0", id, method, params });
    });
  };

  /** No answer can arrive on a closed socket, so settle what still waits for one. */
  const rejectPending = (closed: WebSocket): void => {
    for (const [id, waiter] of pending) {
      if (waiter.socket !== closed) continue;
      pending.delete(id);
      waiter.reject(new Error("ACP socket closed"));
    }
  };

  const dispatch = (message: Rpc): void => {
    if (message.method) {
      if (message.method === "session/update") {
        const update = message.params?.update;
        if (update !== undefined) handlers?.onUpdate(update);
        return;
      }
      if (message.method === "session/request_permission" && message.id != null) {
        const choices = message.params?.options ?? [];
        const selected = selectPermissionOption(choices);
        send({
          jsonrpc: "2.0",
          id: message.id,
          result: {
            outcome: selected
              ? { outcome: "selected", optionId: selected.optionId }
              : { outcome: "cancelled" },
          },
        });
        return;
      }
      return;
    }
    if (message.id != null) {
      const waiter = pending.get(message.id);
      if (waiter) {
        pending.delete(message.id);
        waiter.resolve(message);
      }
    }
  };

  const connect = (): Promise<string> =>
    new Promise<string>((resolve, reject) => {
      handlers?.onStatus("connecting");
      const current = new Impl(options.url);
      let closed = false;
      socket = current;
      current.onopen = () => {
        void (async () => {
          try {
            const init = await request("initialize", {
              protocolVersion: 1,
              clientInfo: {
                name: options.clientName ?? "slopkit-chat",
                version: options.clientVersion ?? "0.1.0",
              },
            });
            if (init.error || init.result?.protocolVersion !== 1) {
              throw new Error(init.error?.message ?? "ACP initialize failed");
            }
            let id = sessionId;
            if (id) {
              const loaded = await request("session/load", {
                sessionId: id,
                cwd: options.cwd ?? "/",
                mcpServers: [],
              });
              if (loaded.error) throw new Error(loaded.error.message);
            } else {
              const created = await request("session/new", {
                cwd: options.cwd ?? "/",
                mcpServers: [],
                ...(options.meta ? { _meta: options.meta } : {}),
              });
              if (created.error || typeof created.result?.sessionId !== "string") {
                throw new Error(created.error?.message ?? "ACP session/new failed");
              }
              id = created.result.sessionId;
              sessionId = id;
            }
            handlers?.onStatus("open");
            resolve(id);
          } catch (error) {
            // `onclose` already reported a closed socket, and one the host
            // closed itself is no error.
            if (!closed && socket === current) {
              handlers?.onError?.(error);
              handlers?.onStatus("error");
            }
            reject(error);
          }
        })();
      };
      current.onmessage = (event: { data: unknown }) => {
        try {
          const text = typeof event.data === "string" ? event.data : String(event.data);
          dispatch(JSON.parse(text) as Rpc);
        } catch {
          /* ignore non-JSON frames */
        }
      };
      current.onerror = () => {
        handlers?.onError?.(new Error("ACP socket error"));
        handlers?.onStatus("error");
        reject(new Error("ACP socket error"));
      };
      current.onclose = () => {
        closed = true;
        rejectPending(current);
        reject(new Error("ACP socket closed"));
        if (!disposed) handlers?.onStatus("closed");
      };
    });

  const source: ChatSource = (nextHandlers) => {
    handlers = nextHandlers;
    if (!socket) {
      ready = connect();
      ready.catch(() => undefined);
    }
    return () => {
      disposed = true;
      socket?.close();
      socket = null;
    };
  };

  return {
    source,
    async prompt(text: string): Promise<AcpPromptResult> {
      const id = await ready;
      const response = await request("session/prompt", {
        sessionId: id,
        prompt: [{ type: "text", text }],
      });
      if (response.error) return { stopReason: "error" };
      const stopReason = response.result?.stopReason;
      const turnId = response.result?._meta?.turnId;
      return {
        stopReason: typeof stopReason === "string" ? stopReason : "end_turn",
        ...(typeof turnId === "string" ? { turnId } : {}),
      };
    },
    async cancel(): Promise<void> {
      const id = sessionId ?? (await ready.catch(() => undefined));
      if (id) send({ jsonrpc: "2.0", method: "session/cancel", params: { sessionId: id } });
    },
    close(): void {
      disposed = true;
      socket?.close();
      socket = null;
    },
    get sessionId(): string | undefined {
      return sessionId;
    },
  };
}
