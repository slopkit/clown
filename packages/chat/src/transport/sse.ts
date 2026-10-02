import type { ChatSource, ChatDecode } from "./source.js";
import { defaultDecode } from "./source.js";

export function sseSource(options: {
  url: string;
  decode?: ChatDecode;
  fetch?: typeof fetch;
}): ChatSource {
  const decode = options.decode ?? defaultDecode;
  const fetchFn = options.fetch ?? fetch;
  return (handlers) => {
    const controller = new AbortController();
    handlers.onStatus("connecting");
    (async () => {
      try {
        const response = await fetchFn(options.url, {
          headers: { Accept: "text/event-stream" },
          signal: controller.signal,
        });
        if (!response.ok || !response.body) throw new Error(`sse ${response.status}`);
        handlers.onStatus("open");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          buffer = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
          let index = buffer.indexOf("\n\n");
          while (index >= 0) {
            const chunk = buffer.slice(0, index);
            buffer = buffer.slice(index + 2);
            const data = chunk
              .split("\n")
              .filter((l) => l.startsWith("data:"))
              .map((l) => l.slice(5).trim())
              .join("\n");
            if (data && !controller.signal.aborted) handlers.onUpdate(decode(data));
            index = buffer.indexOf("\n\n");
          }
        }
        if (!controller.signal.aborted) handlers.onStatus("closed");
      } catch (error) {
        if (!controller.signal.aborted) {
          handlers.onStatus("error");
          handlers.onError?.(error);
        }
      }
    })();
    return () => controller.abort();
  };
}
