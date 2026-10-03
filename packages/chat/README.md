# SlopKit Chat (`@slopkit/chat`)

Chat transcript components for agent sessions. React 19 components plus custom
elements, a generic transport layer, and an ACP model port.

- React components: `@slopkit/chat/react`
- Custom elements: `@slopkit/chat` (registers every element) or
  `@slopkit/chat/elements/<name>`
- Pure model: `@slopkit/chat/model`
- Transport factories: `@slopkit/chat/transport`

The package has no product knowledge. The host supplies a `ChatSource` and,
only if its wire format is not raw ACP, a `decode` function.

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
Viber Kit `--vk-*` tokens from the host. React is bundled for the element
build and is a peer dependency for `@slopkit/chat/react`.

## Components

| React | Element | Key props | Events / methods |
|---|---|---|---|
| `Chat` | `<slopkit-chat>` | `source`, `items`, `density`, `statusLabel`, `renderItem`, `onPrompt`, `onStop`, `onStatus`, `onNavigate`, `onReady` | `connect(source)`, methods `setItems`/`appendUpdate`/`clear`; events `prompt` (`detail.text`), `stop`, `status` (`detail.status`), `navigate` (`detail.id`) |
| `ChatTranscript` | `<slopkit-chat-transcript>` | `items`, `renderItem`, `density` (`comfortable` \| `compact`), `setItems` | `appendUpdate(update)`, `setItems(items)`, `clear()`, `scrollToLatest()` |
| `ChatComposer` | `<slopkit-chat-composer>` | `value`, `disabled`, `readOnly`, `running`, `onSubmit`, `onStop` | events `prompt-submit` (`detail.text`), `stop` |
| `ChatPromptNav` | `<slopkit-chat-prompt-nav>` | `prompts`, `onNavigate` | event `navigate` (`detail.id`) |
| `ChatMessage` | `<slopkit-chat-message>` | `role` (`user` \| `assistant` \| `system`), `text`, `timestamp`, `streaming`, `onCopy` | event `copy` (`detail.text`) |
| `ChatReasoning` | `<slopkit-chat-reasoning>` | `text`, `streaming`, `open` | — |
| `ChatTool` | `<slopkit-chat-tool>` | `name`, `state`, `input`, `output`, `errorText`, `open`, `onToggle` | event `toggle` |
| `ChatCode` | `<slopkit-chat-code>` | `code`, `language`, `showLineNumbers`, `onCopy` | event `copy` (`detail.text`) |
| `ChatStatus` | `<slopkit-chat-status>` | `state` (`idle` \| `connecting` \| `open` \| `closed` \| `error`), `label`, `onRetry` | event `retry` |

Element properties are set as JavaScript properties, not string attributes,
except `density`, `state`, `role`, `running`, `readOnly` and `disabled`, which
are reflected. Events bubble and are composed so they cross the shadow
boundary.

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

Factories in `@slopkit/chat/transport`:

- `webSocketSource({ url, protocols?, decode?, WebSocketImpl? })`
- `sseSource({ url, decode?, fetch? })`
- `iterableSource(asyncIterable, decode?)`
- `pollingSource({ fetch, intervalMs, decode? })`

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
      webSocketSource({ url: `wss://roast.slopkit.dev/sessions/${sessionId}/events` }),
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
npm run typecheck
npm run build
```

`npm run build` writes `dist/elements.js`, `dist/react.js`, `dist/model.js`,
`dist/transport.js`, and one file per element under `dist/elements/`.
