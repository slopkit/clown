import type { ChatSource, ChatDecode } from "./source.js";
import { defaultDecode } from "./source.js";

export function webSocketSource(options: {
  url: string;
  protocols?: string | string[];
  decode?: ChatDecode;
  WebSocketImpl?: typeof WebSocket;
}): ChatSource {
  const decode = options.decode ?? defaultDecode;
  const Impl = options.WebSocketImpl ?? WebSocket;
  return (handlers) => {
    let disposed = false;
    handlers.onStatus("connecting");
    const socket = new Impl(options.url, options.protocols);
    socket.addEventListener("open", () => {
      if (!disposed) handlers.onStatus("open");
    });
    socket.addEventListener("message", (event) => {
      if (!disposed) handlers.onUpdate(decode((event as MessageEvent).data));
    });
    socket.addEventListener("error", (error) => {
      if (disposed) return;
      handlers.onStatus("error");
      handlers.onError?.(error);
    });
    socket.addEventListener("close", () => {
      if (!disposed) handlers.onStatus("closed");
    });
    return () => {
      disposed = true;
      socket.close();
    };
  };
}
