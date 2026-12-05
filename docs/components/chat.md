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
  import '@slopkit/vk-all.js';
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
`webSocketSource`), plus `.setItems()`, `.appendUpdate()`, `.clear()`.

Events (bubbling from `vk-agent-chat`): `prompt` `{ text }`, `stop`,
`status` `{ status }`.


## vk-room-message and vk-reactions

A flat, read-only Matrix room message. The body is the event's
`formatted_body`, already sanitised by the server against the Matrix HTML
allow-list, written into light DOM as-is. It renders without JS and the
element never sanitises it again, so never pass untrusted HTML.

```html
<vk-room-message author="kuba" time="14:52" datetime="2026-12-05T14:52:00Z"
                 href="/chat/pot/$event" day="Today">
  <span slot="reply">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span>
  <p>Does <code>pot clean</code> still need <code>--force</code>?</p>
  <a slot="thread" href="/chat/pot/$event/thread">3 replies in thread</a>
  <vk-reactions slot="reactions">
    <span data-count="3" data-mine title="kuba, devlin and you">👍</span>
    <span data-count="1"><img src="/emoji/blobcat.png" alt=":blobcat:"></span>
  </vk-reactions>
</vk-room-message>
```

- Day separators: set `day="…"` on the first message of each day.
- `continuation` on the next message from the same sender hides the avatar and
  name (screen readers still hear them) and shows the time in the gutter on hover.
- `<mx-reply>` fallbacks inside the body are hidden; put the quote in `slot="reply"`.

## vk-comment-thread and vk-comment

Nested comments. Replies are child `<vk-comment>` elements written after the
parent's body and actions; the thread indents them with guide lines up to
`max-indent` (default 3), after which a reply stays at that level and names the
comment it answers. Narrow threads use a smaller indent.

```html
<vk-comment-thread collapsible>
  <vk-comment author="jules_r" time="2 weeks ago" datetime="2026-11-21" href="#c1">
    <p>Most of my Roast comments are about code.</p>
    <div slot="actions">
      <vk-score score="14">…</vk-score>
      <a href="?reply=1"><vk-icon name="reply"></vk-icon>Reply</a>
    </div>
    <vk-comment author="slopkit" role-tag="Admin" time="12 days ago" edited>
      <p>Planned.</p>
    </vk-comment>
  </vk-comment>
  <vk-comment deleted time="10 days ago"><p>+1</p></vk-comment>
  <vk-comment author="spammer" removed time="8 days ago"></vk-comment>
</vk-comment-thread>
```

`role-tag` is the role label (`role` stays the ARIA attribute). `deleted` marks a
deleted member, `removed` a removed comment. With `collapsible`, each comment
with replies gets a Hide/Show replies button and fires `vk-toggle`.
