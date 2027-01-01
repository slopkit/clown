/**
 * Helpers shared by the Hunt step files: the environment's base URL, polling a
 * page expression, the animations-settled probe, and the open/closed probes
 * for an overlay element.
 */
import type { Context } from "@slopkit/hunt";

export const baseUrl = () => process.env.HUNT_BASE_URL || "http://localhost:8080";

/**
 * A poller for a page expression: it resolves once the expression is truthy
 * and throws with the expression when `timeoutMs` passes. Call `waiter` with
 * other timings; the default `waitUntil` is 10 s, polling every 100 ms.
 */
export function waiter(timeoutMs = 10000, intervalMs = 100) {
  return async (ctx: Context, js: string): Promise<void> => {
    const start = Date.now();
    for (;;) {
      const value = await ctx.browser.eval<boolean>(js);
      if (value) return;
      if (Date.now() - start > timeoutMs) {
        throw new Error(`timed out waiting for: ${js}`);
      }
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  };
}

/** Poll a page expression until it returns truthy. */
export const waitUntil = waiter();

/** True once every animation running on the page has finished. */
export const animationsSettled = `
  document.getAnimations().every((a) => a.playState === 'finished')
`;

/** Page expression: the element with this id has `open` and is not closing. */
export const openProbe = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

/** Page expression: the element with this id has no `open` and is not closing. */
export const closedProbe = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && !el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;
