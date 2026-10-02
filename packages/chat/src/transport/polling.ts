import type { ChatSource, ChatDecode } from "./source.js";
import { defaultDecode } from "./source.js";

export function pollingSource(options: {
  fetch: typeof fetch;
  intervalMs: number;
  url?: string;
  decode?: ChatDecode;
}): ChatSource {
  const decode = options.decode ?? defaultDecode;
  return (handlers) => {
    let stopped = false;
    handlers.onStatus("connecting");
    const tick = async () => {
      if (stopped) return;
      try {
        const response = await options.fetch(options.url ?? "");
        const raw = await response.json();
        if (!stopped) {
          handlers.onStatus("open");
          handlers.onUpdate(decode(raw));
        }
      } catch (error) {
        if (!stopped) {
          handlers.onStatus("error");
          handlers.onError?.(error);
        }
      }
    };
    void tick();
    const timer = setInterval(tick, options.intervalMs);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  };
}
