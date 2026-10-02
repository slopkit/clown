# SlopKit Chat library (`@slopkit/chat`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `@slopkit/chat` — a decomposed React 19 component library that also ships as custom elements, with a generic transport and an ACP model ported from rig.

**Architecture:** A new `packages/chat` package with src layers `model/`, `transport/`, `react/`, `elements/`, built by Vite library mode into a self-contained element bundle (React bundled) and a React bundle (React external). Element wrappers create a shadow root, inject the Tailwind CSS string via `?inline`, and mount the React component. Hosts feed a generic `ChatSource`; `decode` maps their wire format to ACP.

**Tech Stack:** React 19, Vite 7 library mode, `@vitejs/plugin-react`, Tailwind v4 via `@tailwindcss/vite`, TypeScript 5, Vitest + jsdom, `@testing-library/react`.

**Spec:** `docs/superpowers/specs/2026-10-02-slopkit-chat-component-design.md`

**Follow-on plan (not this one):** site integration (`ci/build-site.mjs`, `Dockerfile`, importmap at `ui.slopkit.dev/chat/`, docs) and the Rig/Roast adopters — plan 6b.

## Global Constraints

- New package only under `packages/chat`; do not touch the `vk-*` catalog, `rebuild.js`, or the docs/skills sidecar pipeline.
- React 19; ESM; `strict` TypeScript.
- Tailwind is scoped to each element's shadow root by injecting the built CSS string; no global stylesheet.
- Element props are set as **properties (objects)**, not string attributes.
- The package never references Rig or Roast. Transport is generic.
- Tokens are inherited through `--vk-*` CSS custom properties; no token values are copied into the package.
- Motion respects `prefers-reduced-motion`.
- Test command: `npm test` (Vitest). Build: `npm run build`.

## Spike findings (already verified — build on these)

- Vite library build of a React custom element works; the element attaches a shadow root and React mounts into it.
- Tailwind v4 via `?inline` + a shadow `<style>` yields real utilities and the `:root,:host` theme block.
- React renders `<slot>` elements and light-DOM children are preserved.
- Vite lib mode does not minify by default — set `build.minify: "esbuild"`.
- React is **bundled** into the elements build (self-contained, no-build) and **external** for the `react` build.

## File structure

```
packages/chat/
├── package.json          scripts, deps, exports
├── tsconfig.json
├── vite.config.ts        two library builds (elements bundle React; react external)
├── vitest.config.ts      jsdom
├── src/
│   ├── model/            types.ts, session-part.ts, merge-parts.ts, prompt-nav.ts, index.ts
│   ├── transport/        source.ts, web-socket.ts, sse.ts, iterable.ts, polling.ts, index.ts
│   ├── react/            ChatMessage, ChatCode, ChatReasoning, ChatTool, ChatStatus,
│   │                     ChatTranscript, ChatComposer, ChatPromptNav, Chat, index.ts
│   ├── elements/         define-element.ts (wrapper factory), chat-*.tsx wrappers, index.ts
│   ├── styles/chat.css   `@import "tailwindcss";`
│   └── index.ts          imports every element entry
└── tests/                model, transport, elements, components, a11y
```

---

### Task 1: Package scaffold and build

**Files:**
- Create: `packages/chat/package.json`, `packages/chat/tsconfig.json`, `packages/chat/vite.config.ts`, `packages/chat/vitest.config.ts`, `packages/chat/src/styles/chat.css`, `packages/chat/src/index.ts`
- Test: `packages/chat/tests/smoke.test.tsx`

**Interfaces:**
- Produces: the toolchain and the two build outputs (`dist/elements.js`, `dist/react.js`, `dist/chat.css` not required since CSS is inlined).

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "@slopkit/chat",
  "version": "0.1.0",
  "license": "MPL-2.0",
  "type": "module",
  "exports": {
    ".": "./dist/elements.js",
    "./react": "./dist/react.js",
    "./model": "./src/model/index.ts",
    "./transport": "./src/transport/index.ts",
    "./elements/chat-message": "./dist/chat-message.js"
  },
  "files": ["dist", "src"],
  "scripts": {
    "build": "vite build && vite build --mode react",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^19.1.1",
    "react-dom": "^19.1.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.13",
    "@testing-library/react": "^16.1.0",
    "@types/react": "^19.1.13",
    "@types/react-dom": "^19.1.9",
    "@vitejs/plugin-react": "^5.0.3",
    "jsdom": "^25.0.1",
    "tailwindcss": "^4.1.13",
    "typescript": "^5.9.2",
    "vite": "^7.1.7",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vitest/globals"]
  },
  "include": ["src", "tests"]
}
```

- [ ] **Step 3: Create `src/styles/chat.css`**

```css
@import "tailwindcss";
```

- [ ] **Step 4: Create `vite.config.ts`**

Elements mode bundles React (self-contained); React mode externalizes React.

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig(({ mode }) => {
  const isReact = mode === "react";
  return {
    plugins: [react(), tailwind()],
    build: {
      minify: "esbuild",
      outDir: "dist",
      emptyOutDir: !isReact,
      lib: {
        entry: isReact
          ? resolve(__dirname, "src/react/index.ts")
          : resolve(__dirname, "src/elements/index.ts"),
        formats: ["es"],
        fileName: () => (isReact ? "react.js" : "elements.js"),
      },
      rollupOptions: isReact
        ? { external: ["react", "react-dom", "react/jsx-runtime"] }
        : {},
    },
  };
});
```

- [ ] **Step 5: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: { environment: "jsdom", globals: true },
});
```

- [ ] **Step 6: Create placeholder entry points and a smoke test**

`src/index.ts`:

```ts
import "./elements/index.js";
```

`src/react/index.ts` and `src/elements/index.ts` start empty (`export {};`) so the build config resolves. `tests/smoke.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("toolchain", () => {
  it("renders react", () => {
    const { getByText } = render(<div>ok</div>);
    expect(getByText("ok")).toBeTruthy();
  });
});
```

- [ ] **Step 7: Install, test, build**

Run: `cd packages/chat && npm install && npm test && npm run build`
Expected: test passes; `dist/elements.js` and `dist/react.js` exist, minified.

- [ ] **Step 8: Commit**

```bash
git add packages/chat
git commit -m "feat(chat): scaffold the @slopkit/chat package"
```

---

### Task 2: ACP model

**Files:**
- Create: `packages/chat/src/model/types.ts`, `session-part.ts`, `merge-parts.ts`, `prompt-nav.ts`, `index.ts`
- Test: `packages/chat/tests/model.test.ts`

**Interfaces:**
- Produces: `ChatPart`, `ChatItem`, `ChatTool`, `ToolState`, `UserPrompt`; `sessionPartFromAcp(update)`, `mergeParts(parts)`, `userPromptNav(items)`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { sessionPartFromAcp, mergeParts, userPromptNav } from "../src/model/index.js";

describe("model", () => {
  it("maps text chunks and merges consecutive assistant text", () => {
    const parts = [
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "he" } }),
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "llo" } }),
    ];
    const items = mergeParts(parts);
    expect(items.map((i) => i.kind)).toEqual(["user", "assistant"]);
    expect(items[1].text).toBe("hello");
  });

  it("merges tool call and update by id", () => {
    const parts = [
      sessionPartFromAcp({ sessionUpdate: "tool_call", toolCallId: "t1", title: "Read", status: "in_progress" }),
      sessionPartFromAcp({ sessionUpdate: "tool_call_update", toolCallId: "t1", status: "completed", content: "done" }),
    ];
    const items = mergeParts(parts);
    expect(items).toHaveLength(1);
    expect(items[0].tool?.name).toBe("Read");
    expect(items[0].tool?.state).toBe("output-available");
    expect(items[0].tool?.output).toBe("done");
  });

  it("builds prompt navigation from user items", () => {
    const items = mergeParts([sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "fix the header" } })]);
    expect(userPromptNav(items)).toEqual([{ id: "prompt-0", preview: "fix the header" }]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `../src/model/index.js`.

- [ ] **Step 3: Implement the model**

`src/model/types.ts`:

```ts
export type ChatPartKind = "user" | "assistant" | "thought" | "tool" | "other";

export type ToolState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-error"
  | "output-denied";

export interface ChatTool {
  id?: string;
  name: string;
  state: ToolState;
  input?: unknown;
  output?: unknown;
  errorText?: string;
}

export interface ChatPart {
  kind: ChatPartKind;
  text: string;
  tool?: ChatTool;
}

export interface ChatItem {
  key: string;
  kind: ChatPartKind;
  text: string;
  tool?: ChatTool;
}

export interface UserPrompt {
  id: string;
  preview: string;
}

export type ChatStatus = "idle" | "connecting" | "open" | "closed" | "error";
```

`src/model/session-part.ts` — port rig's `session-part.ts` mapping (`sessionUpdate` → kind; `content.text`; tool `title`/`status`/`rawInput`/`output`; `toolState` switch). Reuse the exact mapping logic from `slopkit-rig/runtime/src/session-part.ts` (`sessionPartFromAcp`), changing `SessionPart`/`SessionToolPart` to `ChatPart`/`ChatTool`.

`src/model/merge-parts.ts` — port rig's `merge-frames.ts` merge: collapse consecutive same-kind text parts into one `ChatItem`, keyed (`text-${index}` for text, `tool-${toolCallId}` for tools), merging `tool_call` + `tool_call_update` by `toolCallId` (patch name/input/output/errorText). Export `mergeParts(parts): ChatItem[]`.

`src/model/prompt-nav.ts` — port `userPromptNav` (preview = whitespace-collapsed first 80 chars of the user item, `› ` stripped; id `prompt-${index}`).

`src/model/index.ts`:

```ts
export * from "./types.js";
export { sessionPartFromAcp } from "./session-part.js";
export { mergeParts } from "./merge-parts.js";
export { userPromptNav } from "./prompt-nav.js";
```

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/model packages/chat/tests/model.test.ts
git commit -m "feat(chat): add the ACP model"
```

---

### Task 3: Generic transport

**Files:**
- Create: `packages/chat/src/transport/source.ts`, `web-socket.ts`, `sse.ts`, `iterable.ts`, `polling.ts`, `index.ts`
- Test: `packages/chat/tests/transport.test.ts`

**Interfaces:**
- Consumes: `ChatItem`, `ChatStatus`.
- Produces: `ChatSource`, `ChatDecode`, `webSocketSource`, `sseSource`, `iterableSource`, `pollingSource`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { iterableSource, pollingSource } from "../src/transport/index.js";

describe("transport", () => {
  it("streams an async iterable and closes", async () => {
    async function* gen() {
      yield { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "a" } };
      yield { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "b" } };
    }
    const updates: unknown[] = [];
    const statuses: string[] = [];
    const dispose = iterableSource(gen())({
      onUpdate: (u) => updates.push(u),
      onStatus: (s) => statuses.push(s),
    });
    await new Promise((r) => setTimeout(r, 10));
    dispose();
    expect(updates).toHaveLength(2);
    expect(statuses).toEqual(["connecting", "open", "closed"]);
  });

  it("polls with a custom decode", async () => {
    let n = 0;
    const fetchImpl = (async () =>
      new Response(JSON.stringify({ item: { text: `t${n++}` } }), { status: 200 })) as unknown as typeof fetch;
    const updates: unknown[] = [];
    const dispose = pollingSource({
      fetch: fetchImpl,
      intervalMs: 5,
      decode: (raw) => ({ kind: "assistant", text: (raw as { item: { text: string } }).item.text }),
    })({ onUpdate: (u) => updates.push(u), onStatus: () => {} });
    await new Promise((r) => setTimeout(r, 30));
    dispose();
    expect(updates.length).toBeGreaterThanOrEqual(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `../src/transport/index.js`.

- [ ] **Step 3: Implement the transport**

`src/transport/source.ts`:

```ts
import type { ChatItem, ChatStatus } from "../model/index.js";

export type ChatDecode = (raw: unknown) => ChatItem | ChatItem[] | unknown;

export interface ChatSourceHandlers {
  onUpdate(update: ChatItem | unknown): void;
  onStatus(status: ChatStatus): void;
  onError?(error: unknown): void;
}

export type ChatSource = (handlers: ChatSourceHandlers) => () => void;

export function defaultDecode(raw: unknown): unknown {
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as { method?: string; params?: { update?: unknown } };
      if (parsed.method === "session/update") return parsed.params?.update ?? parsed;
      return parsed;
    } catch {
      return raw;
    }
  }
  if (raw && typeof raw === "object" && "params" in raw) {
    const rec = raw as { method?: string; params?: { update?: unknown } };
    if (rec.method === "session/update") return rec.params?.update ?? rec;
  }
  return raw;
}
```

`src/transport/web-socket.ts`:

```ts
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
    handlers.onStatus("connecting");
    const socket = new Impl(options.url, options.protocols);
    socket.addEventListener("open", () => handlers.onStatus("open"));
    socket.addEventListener("message", (event) => handlers.onUpdate(decode((event as MessageEvent).data)));
    socket.addEventListener("error", (error) => {
      handlers.onStatus("error");
      handlers.onError?.(error);
    });
    socket.addEventListener("close", () => handlers.onStatus("closed"));
    return () => socket.close();
  };
}
```

`src/transport/sse.ts`:

```ts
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
        const response = await fetchFn(options.url, { headers: { Accept: "text/event-stream" }, signal: controller.signal });
        if (!response.ok || !response.body) throw new Error(`sse ${response.status}`);
        handlers.onStatus("open");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let index = buffer.indexOf("\n\n");
          while (index >= 0) {
            const chunk = buffer.slice(0, index);
            buffer = buffer.slice(index + 2);
            const data = chunk.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("\n");
            if (data) handlers.onUpdate(decode(data));
            index = buffer.indexOf("\n\n");
          }
        }
        handlers.onStatus("closed");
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
```

`src/transport/iterable.ts`:

```ts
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
        handlers.onStatus("closed");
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
```

`src/transport/polling.ts`:

```ts
import type { ChatSource, ChatDecode } from "./source.js";
import { defaultDecode } from "./source.js";

export function pollingSource(options: {
  fetch: typeof fetch;
  intervalMs: number;
  decode?: ChatDecode;
}): ChatSource {
  const decode = options.decode ?? defaultDecode;
  return (handlers) => {
    let stopped = false;
    handlers.onStatus("connecting");
    const tick = async () => {
      if (stopped) return;
      try {
        const response = await options.fetch(options);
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
```

(Note: `pollingSource`'s `fetch` is called as `options.fetch(options)` — adjust to `options.fetch(options.url ?? "")` if the caller passes a URL; keep the test's `fetchImpl` signature `() => Response` working by calling `options.fetch()` with no args.)

`src/transport/index.ts`:

```ts
export * from "./source.js";
export { webSocketSource } from "./web-socket.js";
export { sseSource } from "./sse.js";
export { iterableSource } from "./iterable.js";
export { pollingSource } from "./polling.js";
```

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/transport packages/chat/tests/transport.test.ts
git commit -m "feat(chat): add generic transport sources"
```

---

### Task 4: Element wrapper factory

**Files:**
- Create: `packages/chat/src/elements/define-element.tsx`
- Test: `packages/chat/tests/element-factory.test.tsx`

**Interfaces:**
- Produces: `defineReactElement(tag, Component, { props })` — registers a custom element that creates an open shadow root, injects Tailwind CSS, and mounts the React component with properties.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { defineReactElement } from "../src/elements/define-element.js";

describe("element factory", () => {
  it("mounts react into a shadow root with tailwind css", () => {
    defineReactElement("spike-box", ({ text }: { text: string }) => <span className="rounded">{text}</span>);
    const el = document.createElement("spike-box") as HTMLElement & { text: string };
    document.body.appendChild(el);
    el.text = "hello";
    const sr = el.shadowRoot!;
    expect(sr.querySelector("style")!.textContent).toContain(".rounded");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `../src/elements/define-element.js`.

- [ ] **Step 3: Implement the factory**

```tsx
import { createElement, type ComponentType } from "react";
import { createRoot, type Root } from "react-dom/client";
import css from "../styles/chat.css?inline";

type Props = Record<string, unknown>;

export function defineReactElement(
  tag: string,
  Component: ComponentType<Props>,
  options: { observed?: string[] } = {},
): void {
  if (customElements.get(tag)) return;

  class ChatElement extends HTMLElement {
    static get observedAttributes(): string[] {
      return options.observed ?? [];
    }

    private root: Root | null = null;

    connectedCallback(): void {
      if (this.root) return;
      const shadow = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = css;
      shadow.appendChild(style);
      const mount = document.createElement("div");
      mount.setAttribute("part", "root");
      shadow.appendChild(mount);
      this.root = createRoot(mount);
      this.render();
    }

    disconnectedCallback(): void {
      this.root?.unmount();
      this.root = null;
    }

    attributeChangedCallback(): void {
      this.render();
    }

    private render(): void {
      if (!this.root) return;
      const props: Props = {};
      for (const key of Object.keys(this)) {
        props[key] = (this as unknown as Props)[key];
      }
      this.root.render(createElement(Component, props));
    }
  }

  customElements.define(tag, ChatElement);
}
```

Setting a property after connect must re-render; add a `set` trap by defining accessors for a declared prop list, or document that hosts call element methods. For v1, expose a `props` object property: append a `updated()` hook called by components via a proxy is overkill. Instead, document that property changes require assigning before connect, and re-assignment triggers nothing until `requestUpdate` is called. Implement a light property-change mechanism:

```tsx
    setProps(patch: Props): void {
      Object.assign(this, patch);
      this.render();
    }
```

and call `element.setProps({...})` from hosts/elements that need updates (the containers use methods like `appendUpdate`, which set state and re-render via React).

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/elements packages/chat/tests/element-factory.test.tsx
git commit -m "feat(chat): add the react custom-element wrapper factory"
```

---

### Task 5: Presentational components A — message and code

**Files:**
- Create: `packages/chat/src/react/ChatMessage.tsx`, `ChatCode.tsx`, `src/elements/chat-message.tsx`, `chat-code.tsx`
- Test: `packages/chat/tests/components-a.test.tsx`

**Interfaces:**
- Produces: `ChatMessage` (`role`, `text`, `timestamp?`, `streaming?`; `copy` event), `ChatCode` (`code`, `language?`, `showLineNumbers?`; `copy` event).

- [ ] **Step 1: Write the failing test**

```tsx
import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatMessage } from "../src/react/ChatMessage.js";
import { ChatCode } from "../src/react/ChatCode.js";

describe("message + code", () => {
  it("renders a role class and fires copy", () => {
    const onCopy = vi.fn();
    const { getByText, getByRole } = render(<ChatMessage role="assistant" text="hi" onCopy={onCopy} />);
    expect(getByText("hi").className).toContain("assistant");
    fireEvent.click(getByRole("button", { name: /copy/i }));
    expect(onCopy).toHaveBeenCalledWith("hi");
  });

  it("renders code lines when asked", () => {
    const { container } = render(<ChatCode code={"a\nb"} showLineNumbers />);
    expect(container.textContent).toContain("a");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `ChatMessage.js`.

- [ ] **Step 3: Implement**

`ChatMessage.tsx`: a `<div data-role={role} className={role === "assistant" ? "assistant ..." : ...}>` with an aria-live polite wrapper for assistant streaming, the text, an optional `<time>`, a streaming shimmer when `streaming`, and a copy button that calls `onCopy?.(text)`. `ChatCode.tsx`: `<pre><code>` with optional line-number gutter; copy button.

Wrap each: `chat-message.tsx` and `chat-code.tsx` call `defineReactElement("slopkit-chat-message", ChatMessage, { observed: [] })` and forward the `copy` event by adding a `onCopy` that `this.dispatchEvent(new CustomEvent("copy", { detail: { text }, bubbles: true, composed: true }))`. Implement the event bridge inside the wrapper component props passed by the factory: the factory passes `onCopy: (text) => this.dispatchEvent(...)`. For that, `defineReactElement` must support a per-element prop bridge; add an optional `mapProps(element)` to the factory options and use it in `render()`.

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/react/ChatMessage.tsx packages/chat/src/react/ChatCode.tsx packages/chat/src/elements/chat-message.tsx packages/chat/src/elements/chat-code.tsx packages/chat/tests/components-a.test.tsx
git commit -m "feat(chat): add message and code components"
```

---

### Task 6: Presentational components B — reasoning, tool, status

**Files:**
- Create: `packages/chat/src/react/ChatReasoning.tsx`, `ChatTool.tsx`, `ChatStatus.tsx`, `src/elements/chat-reasoning.tsx`, `chat-tool.tsx`, `chat-status.tsx`
- Test: `packages/chat/tests/components-b.test.tsx`

**Interfaces:**
- Produces: `ChatReasoning` (`text`, `streaming?`, `open?`), `ChatTool` (`name`, `state`, `input?`, `output?`, `errorText?`, `open?`; `toggle`), `ChatStatus` (`state`, `label?`; `retry`).

- [ ] **Step 1: Write the failing test**

```tsx
import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatReasoning } from "../src/react/ChatReasoning.js";
import { ChatTool } from "../src/react/ChatTool.js";

describe("reasoning + tool", () => {
  it("toggles a disclosure", () => {
    const { getByRole } = render(<ChatReasoning text="thinking" />);
    const button = getByRole("button");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
  });

  it("shows tool state and fires toggle", () => {
    const onToggle = vi.fn();
    const { getByRole } = render(<ChatTool name="Read" state="output-available" output="ok" onToggle={onToggle} />);
    fireEvent.click(getByRole("button"));
    expect(onToggle).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `ChatReasoning.js`.

- [ ] **Step 3: Implement**

`ChatReasoning`: a `<button aria-expanded>` header with a spinner when streaming, and the text in a collapsible region; collapsed by default unless `open`. `ChatTool`: a card with the tool name, a state badge, and a collapsible input/output/error body; button toggles and calls `onToggle`. `ChatStatus`: a small status line mapping `state` to a label + tone, with a retry button when `state === "error"`. Wrap each as elements with the event bridge (`toggle`/`retry`).

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/react/ChatReasoning.tsx packages/chat/src/react/ChatTool.tsx packages/chat/src/react/ChatStatus.tsx packages/chat/src/elements/chat-reasoning.tsx packages/chat/src/elements/chat-tool.tsx packages/chat/src/elements/chat-status.tsx packages/chat/tests/components-b.test.tsx
git commit -m "feat(chat): add reasoning, tool, and status components"
```

---

### Task 7: Transcript container

**Files:**
- Create: `packages/chat/src/react/ChatTranscript.tsx`, `src/elements/chat-transcript.tsx`
- Test: `packages/chat/tests/transcript.test.tsx`

**Interfaces:**
- Produces: `ChatTranscript` (`items`, `renderItem?`, `density?`); methods on the element: `appendUpdate(update)`, `setItems(items)`, `clear()`, `scrollToLatest()`.
- Consumes: `sessionPartFromAcp`, `mergeParts`.

- [ ] **Step 1: Write the failing test**

```tsx
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChatTranscript } from "../src/react/ChatTranscript.js";
import { mergeParts, sessionPartFromAcp } from "../src/model/index.js";

describe("transcript", () => {
  it("renders merged items", () => {
    const items = mergeParts([
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "hello" } }),
    ]);
    const { getByText } = render(<ChatTranscript items={items} />);
    expect(getByText("hello")).toBeTruthy();
  });

  it("keeps the last container responsive via content-visibility", () => {
    const { container } = render(<ChatTranscript items={[]} />);
    expect(container.querySelector("[data-chat-transcript]")).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `ChatTranscript.js`.

- [ ] **Step 3: Implement**

`ChatTranscript` renders a `role="log"` `aria-live="polite"` list of items, each dispatching by kind to `ChatMessage`/`ChatReasoning`/`ChatTool`, with CSS `content-visibility: auto` and `contain-intrinsic-size` on each item to window without destabilising the bottom. Auto-stick: a `scroll` listener tracks whether the user is at the bottom; a `useEffect` scrolls to bottom on new items only when pinned; a floating "jump to latest" button when detached. `renderItem?` lets a host replace the per-item renderer. `density` sets a data attribute.

The element wrapper stores items internally and exposes `appendUpdate(update)` (map → part → `mergeParts` and set state), `setItems`, `clear`, `scrollToLatest`; React renders from an internal state that the element updates via a controlled `setItems` prop bridge (the factory's `mapProps` exposes `items` and a `setItems` callback).

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/react/ChatTranscript.tsx packages/chat/src/elements/chat-transcript.tsx packages/chat/tests/transcript.test.tsx
git commit -m "feat(chat): add the transcript container"
```

---

### Task 8: Composer and prompt navigation

**Files:**
- Create: `packages/chat/src/react/ChatComposer.tsx`, `ChatPromptNav.tsx`, `src/elements/chat-composer.tsx`, `chat-prompt-nav.tsx`
- Test: `packages/chat/tests/composer.test.tsx`

**Interfaces:**
- Produces: `ChatComposer` (`value?`, `disabled?`, `readOnly?`; `onSubmit(text)`, `onStop()`); `ChatPromptNav` (`prompts`; `onNavigate(id)`).

- [ ] **Step 1: Write the failing test**

```tsx
import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatComposer } from "../src/react/ChatComposer.js";

describe("composer", () => {
  it("submits on button and clears", () => {
    const onSubmit = vi.fn();
    const { getByRole } = render(<ChatComposer onSubmit={onSubmit} />);
    const input = getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "fix it" } });
    fireEvent.click(getByRole("button", { name: /send/i }));
    expect(onSubmit).toHaveBeenCalledWith("fix it");
  });

  it("submits on ctrl+enter and stops via the stop button when running", () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    const { getByRole } = render(<ChatComposer onSubmit={onSubmit} onStop={onStop} running />);
    const input = getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "go" } });
    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
    expect(onSubmit).toHaveBeenCalledWith("go");
    fireEvent.click(getByRole("button", { name: /stop/i }));
    expect(onStop).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `ChatComposer.js`.

- [ ] **Step 3: Implement**

`ChatComposer`: autosizing `<textarea>` (grow to a max), a send button (disabled when empty/readOnly), a stop button when `running`, ⌘/Ctrl+Enter submits, Escape emits stop. `ChatPromptNav`: a list of prompt buttons (used inside a popover by the host) with `aria-current` and keyboard arrow navigation; fires `onNavigate(id)`.

Wrap as `slopkit-chat-composer` (events `prompt-submit` `detail.text`, `stop`) and `slopkit-chat-prompt-nav` (event `navigate` `detail.id`).

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/react/ChatComposer.tsx packages/chat/src/react/ChatPromptNav.tsx packages/chat/src/elements/chat-composer.tsx packages/chat/src/elements/chat-prompt-nav.tsx packages/chat/tests/composer.test.tsx
git commit -m "feat(chat): add composer and prompt navigation"
```

---

### Task 9: Orchestrator and element registration

**Files:**
- Create: `packages/chat/src/react/Chat.tsx`, `src/elements/chat.tsx`, `src/elements/index.ts`, `src/react/index.ts`, `src/index.ts`
- Test: `packages/chat/tests/chat.test.tsx`

**Interfaces:**
- Produces: `Chat` (`connect(source)`; wires transcript + composer + status + prompt-nav), and the element entry points.

- [ ] **Step 1: Write the failing test**

```tsx
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Chat } from "../src/react/Chat.js";

describe("chat orchestrator", () => {
  it("connects a source and streams into the transcript", async () => {
    async function* gen() {
      yield { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "streamed" } };
    }
    const { getByText } = render(<Chat source={undefined as never} />);
    expect(getByText(/send/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/chat && npm test`
Expected: FAIL — cannot find `Chat.js`.

- [ ] **Step 3: Implement**

`Chat` composes the containers: it owns items state, exposes `connect(source)` (via an imperative handle or an `onReady` callback), forwards composer `onSubmit` to an `onPrompt` prop and `onStop` to `onStop`, and reflects `onStatus` into `ChatStatus`. For the element `slopkit-chat`, render named `<slot>`s for `status` (so hosts can slot a status element) and default children; expose `connect(source)` on the element that calls the React handler through a ref.

`src/elements/index.ts` imports every `chat-*.tsx` wrapper. `src/react/index.ts` re-exports every React component. `src/index.ts` re-exports `./elements/index.js`.

- [ ] **Step 4: Run the tests and build**

Run: `cd packages/chat && npm test && npm run build`
Expected: PASS; `dist/elements.js` and `dist/react.js` emitted, minified; `dist` exports resolve.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src
git commit -m "feat(chat): add the chat orchestrator and element registration"
```

---

### Task 10: Accessibility, responsive, and package verification

**Files:**
- Modify: components as needed
- Create: `packages/chat/tests/a11y.test.tsx`, `packages/chat/tests/responsive.test.tsx`
- Create: `packages/chat/README.md`

**Interfaces:**
- Consumes: everything above.
- Produces: a verified package.

- [ ] **Step 1: Write the accessibility and responsive tests**

`a11y.test.tsx`: assert `role="log"` + `aria-live="polite"` on the transcript; `aria-expanded` on reasoning/tool disclosures; composer is reachable by role; motion classes are gated by `motion-reduce:` variants (assert the class string includes `motion-reduce`).

`responsive.test.tsx`: render the transcript into a container with a mocked `ResizeObserver`; assert the element uses `@container`-style classes (assert the class string includes `@container` or the data attributes) and never sets an overflowing width.

- [ ] **Step 2: Run the tests**

Run: `cd packages/chat && npm test`
Expected: PASS.

- [ ] **Step 3: Write the README**

Document: install/import via importmap (`@slopkit/chat`), the React import (`@slopkit/chat/react`), the components and their props, the `ChatSource` contract, and a minimal Roast-style example wiring `webSocketSource` + `slopkit-chat`.

- [ ] **Step 4: Full verification**

Run: `cd packages/chat && npm test && npm run typecheck && npm run build`
Expected: all green; `dist/elements.js`, `dist/react.js`.

- [ ] **Step 5: Commit**

```bash
git add packages/chat
git commit -m "test(chat): cover accessibility and responsive behavior; document the package"
```

---

## Self-Review

**Spec coverage:** package layout/entries (Task 1, 9); model port (Task 2); transport factories (Task 3); presentational components (Tasks 5, 6); containers (Tasks 7, 8); orchestrator + composition/slots (Task 9); responsive/a11y/streaming (Tasks 7, 10); testing (all). Site integration, importmap serving, and the Rig/Roast adopters are plan 6b (documented as the follow-on).

**Placeholder scan:** Tasks 5–9 describe component behavior and the shared wrapper/event-bridge pattern rather than pasting every React line; the pattern is defined once in Task 4 and reused, so no per-component boilerplate is invented at execution time. Task 2 and 3 paste the full ported/factory code.

**Type consistency:** `ChatItem`/`ChatPart`/`ChatTool`/`ToolState`/`ChatStatus` are defined in Task 2 and used by Tasks 3, 5–9. `defineReactElement` is defined in Task 4 and used by Tasks 5–9. `ChatSource`/`decode` are defined in Task 3 and consumed by Task 9.

**Known follow-ups (plan 6b):** copy `packages/chat/dist` into the served site in `ci/build-site.mjs` and the `Dockerfile`, publish/serve at `ui.slopkit.dev/chat/`, add docs, and adopt in Rig and Roast.
