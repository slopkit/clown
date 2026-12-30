# SlopKit Chat (`@slopkit/chat`)

Chat transcript components for agent sessions. React 19 components plus custom
elements, a generic transport layer, and an ACP model port.

- React components: `@slopkit/chat/react`
- Custom elements: `@slopkit/chat` (registers every element) or
  `@slopkit/chat/elements/<name>`
- Pure model: `@slopkit/chat/model`
- Transport factories: `@slopkit/chat/transport`
- Parts for tool cards: `@slopkit/chat/cards`

The package has no product knowledge. The host supplies a `ChatSource` and,
only if its wire format is not raw ACP, a `decode` function. A product brings
the cards of its own tools, and the host says how to read a session's files.

## Install

```sh
npm install @slopkit/chat react react-dom
```

```js
import "@slopkit/chat"; // defines <slopkit-chat> and the smaller elements
```

The npm package is for projects with a bundler. React, `@pierre/diffs` (with
Shiki), `@pierre/trees` and `markdown-it` are its dependencies, so a project
that already uses one of them ships it once; diffs and file trees load when they
are first shown. The elements use React inside, also in a project that does not.

The colours and fonts are the `--vk-*` tokens of
[`@slopkit/ui`](https://www.npmjs.com/package/@slopkit/ui): import its
`tokens.css`. The menu for layout and theme is a `<vk-popover>`, so import
`@slopkit/ui/overlay/vk-popover.js` as well when you show it.

Without a bundler, load the build on ui.slopkit.dev, which has everything
inside:

## Import

### importmap (custom elements)

```html
<script type="importmap">
{
  "imports": {
    "@slopkit/chat": "https://ui.slopkit.dev/chat/elements.js",
    "@slopkit/chat/react": "https://ui.slopkit.dev/chat/react.js",
    "@slopkit/chat/model": "https://ui.slopkit.dev/chat/model.js",
    "@slopkit/chat/transport": "https://ui.slopkit.dev/chat/transport.js",
    "@slopkit/chat/cards": "https://ui.slopkit.dev/chat/cards.js",
    "@slopkit/chat/elements/": "https://ui.slopkit.dev/chat/elements/"
  }
}
</script>
```

Browsers need the `.js` extension for prefix mappings:

```js
import "@slopkit/chat";
import "@slopkit/chat/elements/chat-transcript.js";
```

Bundlers resolve the extensionless subpaths from `exports`:

```js
import { ChatTranscript } from "@slopkit/chat/react";
import { Chat, ChatComposer } from "@slopkit/chat/react";
import { webSocketSource } from "@slopkit/chat/transport";
import { sessionPartFromAcp } from "@slopkit/chat/model";
```

The element bundle inlines its Tailwind CSS into each shadow root and reads
`--vk-*` tokens from the host. On ui.slopkit.dev React is part of the element
build; from npm it is a peer dependency of every entry.

The React build ships the same styles as a standalone stylesheet. React hosts
must link `@slopkit/chat/chat.css` themselves:

```js
import "@slopkit/chat/chat.css";
```

If the host already runs its own Tailwind pipeline, point `@source` at the
package source instead of linking the built file:

```css
@source "../node_modules/@slopkit/chat/src";
```

## Host height contract

The transcript scrolls internally only when the component has a definite
height. A host must give `<slopkit-chat>` (or `<slopkit-chat-transcript>`) a
height, directly or through an ancestor:

```css
slopkit-chat {
  display: block;
  height: 100%;
}
```

The element factory sets `:host { display: block }` and sizes its shadow mount
to `height: 100%; min-height: 0`, so the transcript's `overflow-y-auto` engages
as soon as the host defines a height.

## React components

| Component | Props |
|---|---|
| `Chat` | `source`, `items`, `density`, `disabled`, `statusLabel`, `renderItem`, `onPrompt`, `onStop`, `onStatus`, `onNavigate`, `onReady` |
| `ChatTranscript` | `items`, `renderItem`, `density`, `setItems` |
| `ChatComposer` | `value`, `disabled`, `readOnly`, `running`, `onSubmit`, `onStop` |
| `ChatPromptNav` | `prompts`, `onNavigate` |
| `ChatMessage` | `role` (`user` \| `assistant` \| `system`), `text`, `timestamp`, `streaming`, `onCopy` |
| `ChatReasoning` | `text`, `streaming`, `open` |
| `ChatTool` | `name`, `state`, `input`, `output`, `errorText`, `open`, `onToggle` |
| `ChatCode` | `code`, `language`, `showLineNumbers`, `onCopy` |
| `ChatStatus` | `state` (`idle` \| `connecting` \| `open` \| `closed` \| `error`), `label`, `onRetry` |

## Custom elements

| Element | Reflected attributes | JS properties / methods | Events |
|---|---|---|---|
| `<slopkit-chat>` | `density` (`comfortable` \| `compact`), `disabled`, `readonly`, `theme` (`light` \| `dark`), `side` (`none` \| `left` \| `right`) | `connect(source)`, `setSession(patch)`, `setItems(items)`, `appendUpdate(update)`, `clear()`, `addAttachment(a)`, `finishTurn(turnId?)`, `setAutoscroll(on)`, `setTheme`, `setLayout`, `toolRenderers`, `attachments`, `theme`, `layout`, `autoscroll` | `prompt` (`detail.text`, `detail.attachments`), `stop`, `cancel` (`detail.turnId`), `layout` (`detail.side`), `tab` (`detail.tab`), `attachment` (`detail.attachment`), `pick-request` (`detail.mode`), `shot-request`, `status` |
| `<slopkit-chat-transcript>` | `density` (`comfortable` \| `compact`) | `setItems(items)`, `appendUpdate(update)`, `clear()`, `scrollToLatest()` | — |
| `<slopkit-chat-composer>` | `value`, `disabled`, `read-only`, `running` | — | `prompt-submit` (`detail.text`), `stop` |
| `<slopkit-chat-prompt-nav>` | — | `prompts` property, `setPrompts(prompts)` | `navigate` (`detail.id`) |
| `<slopkit-chat-message>` | — | `role`, `text`, `timestamp`, `streaming` properties | `copy` (`detail.text`) |
| `<slopkit-chat-reasoning>` | — | `text`, `streaming`, `open` properties | — |
| `<slopkit-chat-tool>` | — | `name`, `state`, `input`, `output`, `errorText`, `open` properties | `toggle` |
| `<slopkit-chat-code>` | — | `code`, `language`, `showLineNumbers` properties | `copy` (`detail.text`) |
| `<slopkit-chat-status>` | — | `state`, `label` properties | `retry` |

Only the attributes in the **Reflected attributes** column are read from markup
and observed for changes. Everything else is a JavaScript property. Assign it
on the element instance before the element is connected, or call
`element.setProps({ ... })` to assign and re-render an element that is already
connected. Setting a plain property after connection does not re-render by
itself. For example:

```js
const message = document.createElement("slopkit-chat-message");
message.role = "assistant";
message.text = "hello";
document.body.append(message);

const status = document.createElement("slopkit-chat-status");
status.setProps({ state: "error" });
```

`<slopkit-chat>` takes its transcript items through `connect(source)` or the
`setItems`/`appendUpdate` methods (`items`, `source`, and `renderItem` are React
props only, not element properties). `density` is exposed as an attribute on
both `<slopkit-chat>` and `<slopkit-chat-transcript>`. `<slopkit-chat>` also
reads `disabled` and `readonly`, which both disable the composer.

The `<slopkit-chat disabled>` attribute disables the prompt composer. The
`<slopkit-chat readonly>` attribute is an alias with the same effect; either
attribute leaves the transcript and prompt navigation interactive. Without
either attribute, the composer is enabled. These attributes are only read from
markup, so they cannot be toggled by setting the `disabled` property after
connection; remove or add the attribute to change the state.

### `<slopkit-chat>` v2

`<slopkit-chat>` is the full session dock: tabs (`Chat · Context · Files · Git ·
Diff`), a `data-side` layout (`none` / `left` / `right`), a display settings menu
(layout, theme, and fill-window/fullscreen), the composer (attachments above
the input, queued items carry attachments), a right-edge minimap, light/dark
theming, and tool rendering through a registry. It reads
`disabled`/`readonly`/`density`/`theme`/`side` from markup and persists layout,
theme, and tab choices to `localStorage`.

The stored window lives under the `slopkit.chat.prefs` key: the layout side,
both pane widths, the theme, and the main and inspector tab selections. It is
read once during the first render, so a reload paints the stored window rather
than the defaults. The host still has the last word: a `side` or `theme` given
to the element wins over the stored value and is re-applied whenever it
changes. Pane widths and tab selections come only from the record.

A record that is not a JSON object — invalid JSON, `null`, an array — counts as
no record, so the window opens with the defaults instead of failing. Removing
the key has the same effect on the next load: the window opens with the
defaults, or the host's `side` and `theme`, and writes a fresh record as soon as
it renders. Removing the key from a window that is already open changes nothing,
because the live values are in memory.

The display settings menu is one button in the toolbar that opens a
`vk-popover` anchored to it, with three groups: layout (dock to no side, left,
or right), theme (light or dark), and fullscreen. Fill window pins the dock to
the viewport: the root takes `data-fill` and goes into the top layer with the
Popover API, so a transformed ancestor cannot clip it. Escape leaves the mode.
Fullscreen calls the Fullscreen API on the dock root instead. The menu
re-anchors itself after a layout switch.

```js
chat.setLayout("right"); // same as picking Right in the menu
chat.setTheme("dark");
chat.setLayout("none");  // back to the dock
```

```js
import { registerTool } from "@slopkit/chat";
import { acpChat } from "@slopkit/chat/transport";

const chat = document.querySelector("slopkit-chat");
chat.setSession({ agent: "deepwriter", repo: "acme/site", branch: "main" });

// An ACP handle from `@slopkit/chat/transport` drives prompts and cancel.
chat.connect(acpChat({ url, sessionId }));

chat.addEventListener("prompt", (event) => {
  console.log(event.detail.text, event.detail.attachments);
});

// Register a custom tool renderer keyed by ACP `ToolCall.name` (fallback `kind`).
registerTool("my-tool", { single: MyTool, multi: MyMulti });
// Equivalent global from a plain <script>:
SlopKitChat.registerTool("my-tool", { single: MyTool, multi: MyMulti });
```

### Cards for your own tools

`@slopkit/chat/cards` has what the built-in cards are made of, so a product can
ship the card of its tool as one small module:

```jsx
import {
  Card, Chip, createElement, IconMerge, inputOf, MarkdownBody, registerTool,
  resultOf, str,
} from "@slopkit/chat/cards";

function DeployCard({ tool }) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  return (
    <Card tool={tool} target={str(input.app)} icon={IconMerge}
      chips={result.live === true ? <Chip tone="ok">live</Chip> : null}>
      <MarkdownBody text={str(input.notes) ?? ""} />
    </Card>
  );
}

registerTool("acme_deploy", { single: DeployCard });
```

`createElement` and `Fragment` are exported too, so the module needs no React of
its own. `useToolEnv()` gives the session the call belongs to.

Register the name as `<server>_<tool>` when the tool comes from an MCP server.
`mcp__acme__deploy`, `acme.deploy`, `acme-deploy` and `acme_deploy` all find
`acme_deploy`. A prefixed name without such a card finds the card of the tool
alone, `deploy`.

The tool registry is a shared array exposed as `chat.toolRenderers`. Built-ins
render `edit`/`write`/`multiedit`/`patch` as a `@pierre/diffs` view, `read`/
`view`/`cat` as a syntax-highlighted code block, `glob`/`grep`/`list`/`search`
as plain output, `bash`/`terminal` with the literal command in the header and
output on expand, and `plan` as a checklist. Unknown tools fall back to a
generic row. An edit tool that sends no diff content block still gets a diff,
built from its structured input (`file_path`/`path`, `old_string`/`new_string`,
`content`). `@pierre/diffs` and `@pierre/trees` are imported lazily per tab, so
Shiki stays out of the base bundle.

Human and agent message bodies render as markdown (`markdown-it` with
`html: false`, `linkify`, `breaks`), so raw HTML is escaped and the default link
validator drops `javascript:` and `data:` URLs. The minimap marks both user and
agent turns, with smaller, fainter dots for agent messages, and the transcript
scrolls to the latest message when turns first appear.

A failed turn is not an agent bubble. When an `agent_message_chunk` carries
`_meta.error`, the transcript renders the chunk text as an error block — danger
bar, `Error` label — and marks it with `role="alert"`, so a screen reader
announces the failure. Any truthy marker works (`true` or a string such as
`"429"`); the block shows the chunk text, not the marker. An item passed to
`setItems` with `kind: "error"` renders the same block. The turn-level `error`
state from `stopReason` is separate and still marks the turn.

The host fills the panes: the element asks no server about a session. Whatever
`setSession(patch)` gets is shown, and each call replaces only the fields it
names: `agent`, `branch`, `repo`, `workdir` and `context` pairs for the Context
pane, `git` (`{ path, status }`) for the Git pane, `diffs` (`{ name, old, new }`)
for the Diff pane.

A file tree can be large, so it is read when it is needed, through `files`:

```js
chat.setSession({
  sessionId: "s1",
  files: {
    // The repository's paths, or with `root` everything around the agent.
    list: async ({ root }) => ["src/a.ts"],
    read: async (path) => ({ content: "…" }), // or { binary: true }
  },
});
```

`list` runs once the Files pane (`root: true`) or the Git pane is opened, and
again after `sessionId` changes. An empty list is an answer; `null` or a
rejected promise is a failure, which keeps `Loading files…` and is tried again
the next time the pane is shown. A list that arrives after the pane has switched
sessions is dropped.

When the host learns that the agent is idle although no `session/prompt` answer
came, `finishTurn()` without an id ends whatever still runs.

Pick and screenshot are host hooks: the element emits `pick-request` /
`shot-request`, and the host calls `chat.addAttachment(payload)`, which emits
`attachment`. `captureElement(el)` and `captureRegion(rect, document)` in
`@slopkit/chat` build those payloads.

The right-edge minimap works as a scrollbar. Clicking the track scrolls the
transcript to that position; dragging scrubs it; the marks on the track still
jump to their message. The track exposes `role="scrollbar"` with the current
position in `aria-valuenow`.

The lock button at the bottom of the minimap controls whether new content
follows. Autoscroll is on by default: appending a turn or an entry scrolls the
transcript to the bottom. Turn it off to leave the viewport where the user put
it, and read or set the state through the element:

```js
chat.setAutoscroll(false); // stop following new content
chat.autoscroll;           // false
chat.setAutoscroll(true);  // re-pin to the bottom and follow again
```

The button carries `aria-pressed` for the same state. It does not change on its
own when the user scrolls; the lock is explicit.

Entries render as they arrive. Each `session/update` is applied on its own and
appends to the running turn, so a thought or message chunk shows up while the
turn is still running, without waiting for `finishTurn`. A running turn that has
not produced an entry yet renders a busy row (a spark mark and pulsing dots,
`role="status"`, `aria-label="Working"`) inside the turn. The first entry
replaces it. Nothing is batched and nothing is deferred to the end of the turn.

Events bubble and are composed so they cross the shadow boundary.

### Replayed prompts and live echoes

The session model keeps one turn per prompt and renders `turn.text` as the user
bubble. An agent may replay a transcript as one `user_message_chunk` per prompt, each
stamped with `_meta.turnId`; the live path also receives a chunk for the same
prompt while the local echo still carries its internal id.

`session.ts` reconciles the two:

- A chunk whose turn id owns a turn fills `turn.text` only when it is empty, so
  replayed prompts appear in order, ahead of that turn's agent entries, and a
  later chunk cannot overwrite a bubble. A chunk with no text is dropped rather
  than leaving an empty turn.
- A chunk whose id no turn owns is a live prompt arriving before the
  `session/prompt` result. `startPrompt` marks the echo's id and text as
  `awaitingId` / `awaitingText`, and a chunk that repeats that text adopts the
  echo onto the runtime id instead of creating a second bubble.
- Any other named id is replayed history: its own turn, `done`, so a historical
  turn does not show the busy affordance forever.

A prompt therefore renders exactly once: live, after a reload, or both.

Hosts do not have to dedupe prompts. Send what the user typed to your
`session/prompt` endpoint and let the transcript render every
`user_message_chunk` it receives.

`Chat` is optional. A host that wants only the transcript renders
`<slopkit-chat-transcript>` and drives it with `appendUpdate` or `setItems`.

## The `ChatSource` contract

A source is a function that receives handlers and returns a dispose function.

```ts
type ChatStatus = "idle" | "connecting" | "open" | "closed" | "error";

interface ChatSourceHandlers {
  onUpdate(update: unknown): void;
  onStatus(status: ChatStatus): void;
  onError?(error: unknown): void;
}

type ChatSource = (handlers: ChatSourceHandlers) => () => void;

type ChatDecode = (raw: unknown) => ChatItem | ChatItem[] | unknown;
```

`decode` turns each raw message into an ACP update or a `ChatItem`. The default
decoder parses raw ACP `session/update` JSON. Supply `decode` only when the
wire format differs.

Only `webSocketSource` has a skip contract: it calls `decode` with the raw
frame (the raw event data, so a custom decoder must parse strings itself if it
expects JSON), and a `decode` that returns `undefined` drops the frame. For
`pollingSource`, `sseSource`, and `iterableSource`, whatever `decode` returns
is always emitted, so their decoders should return a value for every frame.
`pollingSource` calls `decode` with parsed JSON (`response.json()`),
`sseSource` with the decoded event data string, and `iterableSource` with each
item as received.

Factories in `@slopkit/chat/transport`:

- `webSocketSource({ url, protocols?, decode?, WebSocketImpl?, reconnectMs?, maxRetries?, maxReconnectMs?, heartbeatMs?, staleMs?, pingFrame?, pongTypes? })`
- `sseSource({ url, decode?, fetch? })`
- `iterableSource(asyncIterable, decode?)`
- `pollingSource({ fetch, intervalMs, decode? })`
- `acpChat({ url, sessionId?, cwd?, meta?, clientName?, clientVersion?, WebSocketImpl? })`:
  the Agent Client Protocol over a WebSocket. It returns `source`, `prompt` and
  `cancel`, so pass the whole object to `connect`. Anything with those three is
  a client the element can drive.

### `webSocketSource` options

| Option | Type | Behavior |
|---|---|---|
| `url` | `string` | Socket URL. |
| `protocols` | `string \| string[]` | Passed to the `WebSocket` constructor. |
| `decode` | `ChatDecode` | Custom frame decoder; return `undefined` to drop a frame. |
| `WebSocketImpl` | `typeof WebSocket` | Socket constructor override, for tests or non-browser runtimes. |
| `reconnectMs` | `number` | When set, reconnects after a close. Also the base delay for a failed handshake. |
| `maxRetries` | `number` | Consecutive failed handshakes (closed before opening) before giving up; defaults to `5`. |
| `maxReconnectMs` | `number` | Upper bound on the exponential backoff delay; defaults to `30000`. |
| `heartbeatMs` | `number` | When set, sends `pingFrame` on this interval while open. |
| `staleMs` | `number` | When set, closes and reconnects if no frame arrives within this window. |
| `pingFrame` | `unknown` | Frame sent by the heartbeat; defaults to `{ type: "ping" }`. |
| `pongTypes` | `string[]` | Incoming JSON `type` values dropped before `decode`; defaults to `[]` (nothing dropped). Set `["pong"]` to skip heartbeat replies. |

Reconnect, heartbeat, and stale detection are opt-in: leave the option
undefined to disable it. `pongTypes` also defaults to `[]`, so opting into
heartbeat handling means setting both `heartbeatMs` and `pongTypes: ["pong"]`.
`pongTypes` matches the `type` field of a JSON frame. `staleMs` is re-armed by
every incoming frame and, like `reconnectMs`, does not fire after `dispose`.

When `reconnectMs` is set, a close after a successful open reconnects after
`reconnectMs`. A close before the socket ever opens counts as a failed
handshake: it backs off by `min(reconnectMs * 2^failures, maxReconnectMs)`,
where `failures` is the number of consecutive failed handshakes so far, and
gives up with an `"error"` status after `maxRetries` of them. A successful open
resets the counter. This keeps an expired token or bad URL from hot-looping.

## Minimal example

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <script type="importmap">
  {
    "imports": {
      "@slopkit/chat": "https://ui.slopkit.dev/chat/elements.js",
      "@slopkit/chat/transport": "https://ui.slopkit.dev/chat/transport.js"
    }
  }
  </script>
  <style>
    html, body { height: 100%; margin: 0; }
    slopkit-chat { display: block; height: 100%; }
  </style>
</head>
<body>
  <slopkit-chat></slopkit-chat>

  <script type="module">
    import "@slopkit/chat";
    import { webSocketSource } from "@slopkit/chat/transport";

    const sessionId = "abc";
    const chat = document.querySelector("slopkit-chat");

    chat.connect(
      webSocketSource({ url: `wss://agents.example.com/sessions/${sessionId}/events` }),
    );

    chat.addEventListener("prompt", (event) => {
      fetch(`/sessions/${sessionId}/prompt`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: event.detail.text }),
      });
    });

    chat.addEventListener("stop", () => {
      fetch(`/sessions/${sessionId}/stop`, { method: "POST" });
    });
  </script>
</body>
</html>
```

The WebSocket is expected to emit ACP `session/update` frames, so the default
`decode` applies. For a different wire format, pass `decode` to the factory.

## Development

```bash
npm test
npm run check
npm run build
```

`node ci/build-npm-chat.mjs` in the root of the repository builds the npm
package. `npm run build` is the build for ui.slopkit.dev: it writes `dist/elements.js`, `dist/react.js`, `dist/chat.css`,
`dist/model.js`, `dist/transport.js`, `dist/cards.js`, one file per element under
`dist/elements/`, and type declarations under `dist/types/`.
