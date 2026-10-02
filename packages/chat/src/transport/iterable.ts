import type { ChatSource, ChatDecode } from "./source.js";
import { defaultDecode } from "./source.js";

export function iterableSource(
  iterable: AsyncIterable<unknown>,
  decode: ChatDecode = defaultDecode,
): ChatSource {
  return (handlers) => {
    const controller = new AbortController();
    handlers.onStatus("connecting");
    (async () => {
      try {
        handlers.onStatus("open");
        for await (const raw of iterable) {
          if (controller.signal.aborted) break;
          handlers.onUpdate(decode(raw));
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
