# SlopKit Chat component

**Status:** Draft (review)
**Date:** 2026-10-02
**Related:** [Astro component set](./2026-09-23-astro-components-design.md), [`AGENTS.md`](../../../AGENTS.md), the SlopKit Roast repo `docs/superpowers/specs/2026-10-02-agent-plugin-registry-design.md` (external)

Sub-project 6 of the Roast agent-plugin effort. It extracts the transcript UI currently embedded in SlopKit Rig (`runtime/web-transcript`) into a reusable, embeddable component package and improves it for a narrow sidebar. The first consumer is the Roast review shell.

## Purpose

Rig renders an ACP agent session as a React app in a full-page iframe (`/transcript`), fed by rig's logs WebSocket. Roast needs the same experience inside its review sidebar, a much narrower space, and should not copy rig code.

Extract the transcript into a **separate package of small, independently reusable components** that both Rig and Roast consume. Improve layout, streaming behavior, and narrow-width ergonomics.

## Decisions

- New package `packages/chat`, name `@slopkit/chat`, served from `ui.slopkit.dev/chat/`. Kept out of the `vk-*` catalog, `rebuild.js`, and the docs/skills sidecar pipeline. Viber Kit's no-build `vk-*` promise is untouched.
- Source is **React 19** components. They are exported as React components **and** wrapped as custom elements. Rig (React) uses `/react`; Roast (vanilla, importmap) uses the element wrappers.
- Shadow DOM for element wrappers; Tailwind scoped inside the shadow root; Viber Kit design tokens inherited through CSS custom properties.
- **Transport is generic.** `@slopkit/chat` never references Rig or Roast. Hosts supply a `ChatSource` and, only if their wire format is not raw ACP, a `decode` function.
- The component is **decomposed** into presentational pieces and containers rather than one monolith, so a host can take only what it needs.
- UX scope is **core + power features** (below).

## Package layout and entry points

```
packages/chat/
├── model/          @slopkit/chat/model        (pure TS, no DOM)
├── transport/      @slopkit/chat/transport    (generic sources)
├── react/          @slopkit/chat/react        (React components)
├── elements/       @slopkit/chat/elements/*   (custom-element wrappers)
└── index.js        @slopkit/chat              (registers all elements)
```

- `@slopkit/chat` registers every element (convenience).
- `@slopkit/chat/elements/chat-tool.js` etc. register one element, mirroring Viber Kit's granular import pattern.
- A build (Vite library mode) emits the ESM bundles and CSS to `packages/chat/dist/`, served at `ui.slopkit.dev/chat/`. Committed/served as a build artifact; the rest of the repo stays no-build.

## Component inventory

### Model — `@slopkit/chat/model`

Port of rig's `session-part.ts` and `merge-frames.ts`, with no imports outside the package.

- `AcpUpdate` types (`user_message_chunk`, `agent_message_chunk`, `agent_thought_chunk`, `tool_call`, `tool_call_update`, `plan`, `usage_update`, other).
- `sessionPartFromAcp(update): ChatPart`.
- `mergeParts(parts): ChatItem[]` — collapses consecutive text chunks and merges `tool_call` + `tool_call_update` by `toolCallId`.
- `userPromptNav(items): UserPrompt[]`.
- `ChatItem`, `ChatPart`, `ChatTool`, `ToolState`, `UserPrompt` types.

This layer is usable headless by any renderer.

### Transport — `@slopkit/chat/transport`

One interface and generic factories. No product knowledge.

```ts
type ChatStatus = "idle" | "connecting" | "open" | "closed" | "error";

interface ChatSourceHandlers {
  onUpdate(update: ChatItem | AcpUpdate): void;
  onStatus(status: ChatStatus): void;
  onError?(error: unknown): void;
}

type ChatSource = (handlers: ChatSourceHandlers) => () => void; // dispose
```

`ChatSource` is a plain function, not an object with a `subscribe` method.

Factories:

- `webSocketSource({ url, protocols?, decode? })`
- `sseSource({ url, decode?, fetch? })`
- `iterableSource(asyncIterable, decode?)`
- `pollingSource({ fetch, intervalMs, decode? })`

`decode` receives the raw message and returns an `AcpUpdate`, a `ChatItem`, or an array of either. An array of `ChatItem` is merged in directly; other array entries map through `sessionPartFromAcp`. The default `decode` parses raw ACP `session/update` JSON. A host only supplies `decode` when its wire format differs.

### Presentational components

Each is a React component and a custom element. Props are set as properties (objects), not string attributes.

| Element | React | Props | Events |
|---|---|---|---|
| `<slopkit-chat-message>` | `ChatMessage` | `role` (`user`\|`assistant`\|`system`), `text`, `timestamp?`, `streaming?` | `copy` |
| `<slopkit-chat-reasoning>` | `ChatReasoning` | `text`, `streaming?`, `open?` | — |
| `<slopkit-chat-tool>` | `ChatTool` | `name`, `state`, `input?`, `output?`, `errorText?`, `open?` | `toggle` |
| `<slopkit-chat-code>` | `ChatCode` | `code`, `language?`, `showLineNumbers?` | `copy` |
| `<slopkit-chat-status>` | `ChatStatus` | `state`, `label?` | `retry` |

### Containers

| Element | React | Responsibility |
|---|---|---|
| `<slopkit-chat-transcript>` | `ChatTranscript` | Renders `ChatItem[]`; auto-stick-to-bottom with jump-to-latest. Methods: `appendUpdate`, `setItems`, `clear`, `scrollToLatest`. *(v2: virtualization, transcript search, slot-based custom item renderer.)* |
| `<slopkit-chat-composer>` | `ChatComposer` | Autosize textarea; send + stop; ⌘/Ctrl+Enter; read-only/disabled mode. Events: `prompt-submit` (`detail.text`), `stop`. |
| `<slopkit-chat-prompt-nav>` | `ChatPromptNav` | Prompt list over the transcript. Events: `navigate` (`detail.id`). |
| `<slopkit-chat>` | `Chat` | Convenience orchestrator. Renders its own transcript, composer, and status view; methods `connect(source)`, `setItems`, `appendUpdate`, `clear`; events `prompt`, `stop`, `status`, `navigate`. A `status` slot is available for custom status UI but is not auto-bound. Optional. |

## Composition

**v1 uses React-managed composition.** `<slopkit-chat>` renders its own
transcript, composer, and status view, and renders a `status` slot whose
fallback is the built-in status view. Slotted light-DOM children are **not**
auto-wired: when a host supplies a `<slopkit-chat-status slot="status">`, it
replaces the status UI but the orchestrator does not subscribe to it or connect
the other slotted pieces. Slot-wiring is deferred to v2.

A host that wants to arrange the pieces itself composes the granular elements
directly: render `<slopkit-chat-transcript>` and drive it with `appendUpdate` or
`setItems`, and dispatch `prompt-submit`/`stop` from its own composer markup.

## Responsive and narrow-sidebar design

- Container queries, not viewport media queries. The transcript adapts to its own width. Breakpoints come from `--vk-breakpoint-*` tokens; no hardcoded values.
- Below the narrow breakpoint: reduce spacing and type scale, and keep prompt navigation reachable as a compact horizontal strip above the transcript. *(v2: replace the strip with the command-palette popover.)* Collapse tool cards by default; keep reasoning collapsed by default.
- No horizontal page scroll. Code blocks, tables, and tool input/output scroll within their own containers.
- `density` attribute (`comfortable` | `compact`) for hosts that want to force a mode.

## Streaming behavior

- Items update incrementally from `appendUpdate`; stable keys by item/tool id.
- `tool_call` and `tool_call_update` merge onto one card (from `mergeParts`).
- Auto-stick to bottom while new items arrive, unless the user has scrolled up; show a jump-to-latest button when detached.
- Streaming indicators on the active assistant message, reasoning, and running tool.
- All motion respects `prefers-reduced-motion`.

## Power features

Delivered in v1:

- Prompt navigation (replaces rig's fixed 11rem rail). Rendered as a side rail
  on wide containers and a compact horizontal strip on narrow ones.
- Auto-stick-to-bottom, jump-to-latest, and incremental streaming (from the
  core scope; listed here for contrast).
- Copy buttons on messages and code blocks.

Deferred to v2 (not delivered in v1):

- Command-palette prompt navigation popover.
- Transcript search/filter with match highlight and next/previous.
- Virtualization for long transcripts (windowed list, stable keys).
- Copy buttons on tool input/output.
- Relative timestamps with a toggle to absolute.
- Slot-wiring: auto-connecting slotted light-DOM children.

## Accessibility

- Transcript is a `log`/`list` with appropriate roles; new agent messages announce via `aria-live="polite"`.
- Composer is keyboard-first; ⌘/Ctrl+Enter sends, Escape cancels a running turn (emits `stop`).
- Tool and reasoning disclosures use button + `aria-expanded`.
- Focus is managed on prompt navigation and search.
- Reduced-motion honored; contrast uses Viber Kit tokens.

## Theming

- Inherit Viber Kit tokens (`--vk-*`) from the host. Element wrappers expose the tokens into the shadow root; no token values are copied.
- Light and dark follow the host's color mode. `density` and `open` are the only chat-specific knobs in v1.

## Testing

Tests run against the built package output.

- **Model:** port rig's mapping tests (chunk merge, tool merge, prompt nav) and extend for edge cases.
- **Components:** element API and events; `appendUpdate`/`setItems`/`clear`; composer events; tool/reasoning toggling.
- **Responsive:** render the transcript in a container of narrow/medium/wide widths and assert layout class/attribute changes and absence of overflow.
- **Transport:** `webSocketSource`, `sseSource`, `iterableSource`, `pollingSource` against fakes, including status transitions, `decode`, and dispose.
- **A11y:** roles, `aria-live`, `aria-expanded`, focus order, reduced motion.
- Visual regression is out of scope for v1.

## Integration

### Rig (cross-repo, follow-up)

Replace the full-page `/transcript` iframe with `<slopkit-chat>` plus `webSocketSource`. Prefer refactoring rig's logs WebSocket to emit ACP `session/update` frames so the default `decode` applies and no rig-specific mapping remains. Keep the static `/transcript` route as a fallback during the transition, then remove it and the `web-transcript` app.

### Roast

The review shell sidebar (`vk-dock`) hosts `<slopkit-chat>`, fed by a `ChatSource` built over Roast's session event endpoint from Roast sub-project 2. The Roast-specific `decode` lives in Roast, not in this package. Composer `prompt-submit` posts to Roast's prompt route, which forwards to the ACP session.

## Risks and open questions

- **React + element duality.** Two public APIs per component doubles documentation and testing. Mitigation: generate element wrappers mechanically from React props; document the React API once.
- **Shadow DOM + Tailwind.** Tailwind must be scoped to the shadow root; confirm the build emits usable scoped CSS and that styles do not leak.
- **Slots through React.** Resolved for v1 by not auto-wiring slotted children; `<slopkit-chat>` renders its own pieces and exposes only a `status` slot as a static UI override. Full slot-wiring remains a v2 item.
- **Virtualization vs streaming.** Windowing a live-appending list needs care to keep the pinned bottom stable. Prototype before committing.
- **Rig refactor cost.** Emitting ACP frames from rig's logs WS may ripple into rig's log model; scoped as a follow-up in the rig repo.

## Spec family

See the Roast spec `docs/superpowers/specs/2026-10-02-agent-plugin-registry-design.md`. This is sub-project 6 and depends on sub-project 1 for Roast integration and sub-project 2 for the session event stream.
