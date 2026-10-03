# SlopKit Chat site integration (plan 6b-1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `packages/chat` in the site build and serve its `dist` at `ui.slopkit.dev/chat/`, so `@slopkit/chat` is importable via the existing `"@slopkit/": "https://ui.slopkit.dev/"` importmap, with a working demo page and docs.

**Architecture:** The chat package is a build artifact in a no-build repo. The Docker build runs the chat build (React/Vite) then `ci/build-site.mjs` copies `packages/chat/dist` into `public/chat`, and a demo page is copied to `public/chat/index.html`. Local development builds chat and runs the same `build-site.mjs`. The chat package stays out of the `vk-*` catalog, `rebuild.js`, and the docs/skills sidecar pipeline.

**Tech Stack:** Docker (node:26 build stage + nginx), Node `ci/build-site.mjs`, the existing `packages/chat` Vite build, plain HTML demo.

**Spec:** `docs/superpowers/specs/2026-10-02-slopkit-chat-component-design.md` (package layout/entries; the chat dist is the delivery surface)
**Predecessor:** `docs/superpowers/plans/2026-10-02-slopkit-chat-library.md` (plan 6a, merged).

## Global Constraints

- Do not touch the `vk-*` catalog, `rebuild.js`, `docs-categories.js`, or the docs/skills sidecar pipeline.
- The chat build output is served as-is; no bundling at the edge.
- The site's importmap convention is `"@slopkit/": "https://ui.slopkit.dev/"`; chat must resolve as `@slopkit/chat/...`.
- `public/` is generated and gitignored; all demo/doc sources live under `packages/chat` or `docs/`.
- Do not stage the repo's pre-existing unrelated changes (`AGENTS.md`, `packages/components/charts/*`, `ci/cloudflare-purge.mjs`, the astro spec).

## File structure

- `.dockerignore` — exclude `packages/chat/node_modules` and `packages/chat/dist` from the build context.
- `Dockerfile` — install + build `packages/chat` before `ci/build-site.mjs`.
- `ci/build-site.mjs` — copy `packages/chat/dist` → `public/chat`, and `packages/chat/demo/index.html` → `public/chat/index.html`.
- `packages/chat/demo/index.html` — a working demo of the elements + a fake `ChatSource`.
- `docs/getting-started.md` — a hosted importmap snippet for `@slopkit/chat`.

---

### Task 1: Build and serve the chat dist

**Files:**
- Modify: `.dockerignore`, `Dockerfile`, `ci/build-site.mjs`

**Interfaces:**
- Produces: `public/chat/elements.js`, `public/chat/chat.css`, `public/chat/model.js`, `public/chat/transport.js`, `public/chat/elements/*.js`, and shared chunks.

- [ ] **Step 1: Exclude chat build outputs from the Docker context**

Append to `.dockerignore`:

```
packages/chat/node_modules
packages/chat/dist
```

- [ ] **Step 2: Build chat in the Docker build stage**

In `Dockerfile`, in the `build` stage, before `RUN node rebuild.js && node ci/build-site.mjs`, add the chat build. Copy the package manifests first for cache efficiency, then install and build:

```dockerfile
COPY packages/chat/package.json packages/chat/package-lock.json packages/chat/
RUN cd packages/chat && npm ci

COPY packages/chat packages/chat
COPY ci/build-site.mjs ci/build-site.mjs

RUN node rebuild.js && cd packages/chat && npm run build && cd /app && node ci/build-site.mjs
```

(Reorder the existing `COPY rebuild.js`, `COPY ci/build-site.mjs`, and `COPY packages/components` lines so the manifests copy happens before `npm ci`, and the full `packages/chat` copy happens before the build. Keep `docs/components` and `.cursor/skills/slopkit-ui` copies as-is.)

- [ ] **Step 3: Copy the dist into the site artifact**

In `ci/build-site.mjs`, after the existing `cpSync(src, dest, ...)`, add:

```js
import { cpSync as copy } from 'node:fs'; // already imported: cpSync
const chatDist = join(root, 'packages/chat/dist');
const chatDemo = join(root, 'packages/chat/demo/index.html');
try {
  cpSync(chatDist, join(dest, 'chat'), { recursive: true });
  mkdirSync(join(dest, 'chat'), { recursive: true });
  cpSync(chatDemo, join(dest, 'chat', 'index.html'));
  console.log('Chat artifact → public/chat');
} catch (error) {
  console.error('Chat artifact missing — build packages/chat first:', error.message);
  process.exitCode = 1;
}
```

(Adjust imports — `cpSync` and `mkdirSync` are already imported; do not add a duplicate import.)

- [ ] **Step 4: Verify locally**

Run:
```bash
cd packages/chat && npm ci && npm run build && cd .. && node ci/build-site.mjs
test -f public/chat/elements.js && test -f public/chat/chat.css && test -f public/chat/elements/chat-transcript.js && echo OK
```
Expected: `OK`; `public/chat` contains the dist files.

- [ ] **Step 5: Commit**

```bash
git add .dockerignore Dockerfile ci/build-site.mjs
git commit -m "build(chat): serve the chat dist at /chat"
```

---

### Task 2: Demo page at `/chat/`

**Files:**
- Create: `packages/chat/demo/index.html`

**Interfaces:**
- Consumes: the served dist (`./elements.js`, `./chat.css`).
- Produces: `public/chat/index.html` (via Task 1).

- [ ] **Step 1: Write the demo**

`packages/chat/demo/index.html` — a minimal page that links Viber Kit CSS + chat CSS, imports the elements barrel, wires a fake `ChatSource` that streams a short scripted conversation, and lets the composer echo prompts:

```html
<!doctype html>
<html lang="en" data-vk-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>SlopKit Chat</title>
    <link rel="stylesheet" href="https://ui.slopkit.dev/slopkit-ui.css" />
    <link rel="stylesheet" href="./chat.css" />
    <style>
      html, body { margin: 0; height: 100%; }
      body { display: flex; justify-content: center; background: var(--vk-color-bg, #0a0c10); }
      slopkit-chat { width: min(42rem, 100%); height: 100dvh; display: block; }
    </style>
    <script type="importmap">
      {
        "imports": {
          "@slopkit/chat": "./elements.js",
          "@slopkit/chat/": "./"
        }
      }
    </script>
  </head>
  <body>
    <slopkit-chat id="chat"></slopkit-chat>
    <script type="module">
      import "@slopkit/chat";
      const chat = document.getElementById("chat");

      const script = [
        { sessionUpdate: "user_message_chunk", content: { type: "text", text: "Make the header sticky." } },
        { sessionUpdate: "agent_thought_chunk", content: { type: "text", text: "Checking the layout…" } },
        { sessionUpdate: "tool_call", toolCallId: "t1", title: "Read src/header.css", status: "in_progress" },
        { sessionUpdate: "tool_call_update", toolCallId: "t1", status: "completed", content: "found .header" },
        { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "Updated the header to position: sticky." } },
      ];

      chat.connect((handlers) => {
        let raf;
        let i = 0;
        handlers.onStatus("connecting");
        const tick = () => {
          if (i < script.length) {
            handlers.onUpdate(script[i++]);
            raf = setTimeout(tick, 700);
          } else {
            handlers.onStatus("open");
          }
        };
        handlers.onStatus("open");
        tick();
        return () => clearTimeout(raf);
      });

      chat.addEventListener("prompt", (event) => {
        chat.appendUpdate({
          sessionUpdate: "user_message_chunk",
          content: { type: "text", text: event.detail.text },
        });
        chat.appendUpdate({
          sessionUpdate: "agent_message_chunk",
          content: { type: "text", text: "Thanks — noted." },
        });
      });
      chat.addEventListener("stop", () => {});
    </script>
  </body>
</html>
```

- [ ] **Step 2: Rebuild the site and eyeball the demo**

Run: `cd packages/chat && npm run build && cd .. && node ci/build-site.mjs`
Then serve `public/` (e.g. `node serve.js public`) and open `http://localhost:8080/chat/`.
Expected: the transcript streams the scripted items; the composer sends and echoes.

- [ ] **Step 3: Commit**

```bash
git add packages/chat/demo/index.html
git commit -m "docs(chat): add a served demo page"
```

---

### Task 3: Document the hosted import path

**Files:**
- Modify: `docs/getting-started.md`

- [ ] **Step 1: Add the chat importmap snippet**

In `docs/getting-started.md`, under the "From the SlopKit UI site" section, add:

```markdown
### Chat components

`@slopkit/chat` ships React components and custom elements (built and served at `/chat/`):

```html
<link rel="stylesheet" href="https://ui.slopkit.dev/chat/chat.css" />
<script type="importmap">
{
  "imports": {
    "@slopkit/chat": "https://ui.slopkit.dev/chat/elements.js",
    "@slopkit/chat/": "https://ui.slopkit.dev/chat/"
  }
}
</script>
<script type="module">
  import "@slopkit/chat"; // registers slopkit-chat-* elements
</script>
```

See `packages/chat/README.md` for the component API and the `ChatSource` contract.
```

- [ ] **Step 2: Commit**

```bash
git add docs/getting-started.md
git commit -m "docs: document the hosted @slopkit/chat import"
```

---

### Task 4: Verification

**Files:**
- Create: `ci/verify-chat-site.mjs`

- [ ] **Step 1: Write a build verification script**

`ci/verify-chat-site.mjs` asserts the served artifact exists and is importable-by-path after a site build:

```js
#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const required = [
  "public/chat/elements.js",
  "public/chat/chat.css",
  "public/chat/model.js",
  "public/chat/transport.js",
  "public/chat/elements/chat-transcript.js",
  "public/chat/index.html",
];

let ok = true;
for (const rel of required) {
  if (!existsSync(join(root, rel))) {
    console.error(`missing: ${rel}`);
    ok = false;
  }
}
const elements = readFileSync(join(root, "public/chat/elements.js"), "utf8");
if (!elements.includes("slopkit-chat")) {
  console.error("elements.js does not register slopkit-chat");
  ok = false;
}
if (!ok) process.exit(1);
console.log("chat site artifact OK");
```

- [ ] **Step 2: Run it**

Run: `cd packages/chat && npm run build && cd .. && node ci/build-site.mjs && node ci/verify-chat-site.mjs`
Expected: `chat site artifact OK`.

- [ ] **Step 3: Confirm the Docker build still assembles**

Run: `docker build -t slopkit-ui-chat-test . && docker run --rm slopkit-ui-chat-test sh -c 'test -f /usr/share/nginx/html/chat/elements.js && echo docker-ok'`
Expected: `docker-ok`. (If Docker is unavailable in this environment, record that the Dockerfile was reviewed against the local build and skip.)

- [ ] **Step 4: Commit**

```bash
git add ci/verify-chat-site.mjs
git commit -m "ci(chat): verify the served chat artifact"
```

---

## Self-Review

**Spec coverage:** the chat dist is built and served at `/chat/` (Task 1); a demo page proves the elements load and stream in the no-build, importmap world (Task 2); docs give the hosted import path (Task 3); verification asserts the artifact (Task 4). The `vk-*` catalog, `rebuild.js`, and the sidecar pipeline are untouched.

**Placeholder scan:** Task 1's `ci/build-site.mjs` snippet notes the imports already present; the Dockerfile step says which lines to reorder. No TBDs.

**Type consistency:** none (no TS). The served paths (`/chat/elements.js`, `/chat/elements/<name>.js`, `/chat/chat.css`) match `packages/chat/dist` emitted in plan 6a and the package's `exports`.

**Deferred (separate plans):** Rig adoption (6b-2) and Roast adoption (6b-3); publishing `@slopkit/chat` to the npm registry.
