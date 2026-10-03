# Chat Components

## vk-chat-bubble

Individual chat message bubble with avatar, time, and status.

```html
<vk-chat-bubble side="left" time="10:30 AM" name="Alice">
  Hey, how are you?
</vk-chat-bubble>

<vk-chat-bubble side="right" time="10:31 AM" status="read">
  I'm good, thanks!
</vk-chat-bubble>
```

| Attribute | Values | Description |
|---|---|---|
| `side` | `left`, `right` | Message alignment |
| `time` | string | Timestamp display |
| `status` | `sent`, `delivered`, `read` | Message status |
| `name` | string | Sender name |
| `variant` | `filled`, `outlined` | Bubble style |
| `size` | `sm`, `md` | Size |

Slot: `avatar` — custom avatar element (defaults to `vk-avatar` with initials)

## vk-chat-history

Chat conversation container with header, message list, and input area.

```html
<vk-chat-history name="Alice" presence="Online" variant="elevated">
  <vk-chat-bubble side="left" time="10:30">Hey!</vk-chat-bubble>
  <vk-chat-bubble side="right" time="10:31" status="read">Hi!</vk-chat-bubble>
</vk-chat-history>
```

| Attribute | Description |
|---|---|
| `name` | Chat participant name |
| `presence` | Status text (e.g., "Online", "Typing...") |
| `variant` | `outlined`, `elevated` |
| `no-input` | Hide the input area |
| `no-header` | Hide the header |

Events: `vk-send` with `{ text }` detail (when user sends a message)
Method: `.scrollToBottom()` — scroll to the latest message

## vk-agent-chat

Streaming agent chat for ACP sessions. A thin wrapper around the
[`@slopkit/chat`](https://ui.slopkit.dev/chat/) element (`<slopkit-chat>`): it
renders raw ACP `session/update` frames, shows a composer, and forwards the
`prompt` / `stop` / `status` events. It has no bundled copy of the chat code —
load the element from the same origin (`/chat/elements.js`, which the SlopKit UI
site serves).

```html
<vk-agent-chat id="agent" density="compact" style="height: 360px"></vk-agent-chat>

<script type="module">
  import '@slopkit/ui';
  import { webSocketSource } from '@slopkit/chat/transport.js';
  document
    .getElementById('agent')
    .connect(webSocketSource({ url: 'wss://example.test/sessions/1/acp/ws' }));
</script>
```

| Attribute | Values | Description |
|---|---|---|
| `disabled` | boolean | Disable the composer (no token / read-only view) |
| `readonly` | boolean | Alias for `disabled` |
| `density` | `compact`, `comfortable` | Composer spacing |

Method: `.connect(source)` — connect a `@slopkit/chat` `ChatSource` (e.g.
`webSocketSource`), plus `.disconnect()`, `.setItems()`, `.appendUpdate()`,
`.clear()`.

Events (bubbling from `vk-agent-chat`): `prompt` `{ text }`, `stop`,
`status` `{ status }`.

