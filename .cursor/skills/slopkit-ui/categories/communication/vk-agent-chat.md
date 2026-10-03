# vk-agent-chat

communication · `packages/components/communication/vk-agent-chat.js`

Streaming agent chat that wraps the @slopkit/chat element.

## attrs
disabled: bool — Disable the composer (no token / read-only view).
readonly: bool — Alias for disabled.
density: compact|comfortable — Composer spacing.

## events
prompt — { text: string }
stop — {}
status — { status: string }

## example

<vk-agent-chat style="height:360px;max-width:420px"></vk-agent-chat>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
