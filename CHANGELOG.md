# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.4.0] - 2027-01-01

`@slopkit/ui` 0.4.0.

### Added

- `vk-metric` shows a number from an address that says what the number means: as a tile, a row, text in a sentence or a chart. The format is that of [gawk's cards](https://gitlab.techtailors.net/slopkit/gawk/-/blob/main/docs/cards.md); any product can answer in it.
- `vk-chart` has the property `overrides`: ECharts options that may hold functions, such as formatters, which the JSON of `options` cannot. Each of its top-level keys replaces the one of `options`.

### Fixed

- `vk-chart` draws a time axis in the colours of the theme, like its other axes. Before, it had ECharts' own.
- `vk-chart` measures the labels of its axes in the font it draws them in, so the room it keeps for them fits.

## [0.3.0] - 2026-12-31

`@slopkit/ui` 0.3.0.

### Added

- The theme `crank` (`/themes/crank.css`), ultramarine, for the site of Crank.

### Fixed

- `vk-menu` opens and closes on a click on its trigger, and a click on an item sends `vk-select` and closes it. Before, only the keyboard and the `open` attribute worked.
- The site header marks the link of the current page, for the eye and for assistive technology.
- `vk-panel` shows a label from `slot="label"`, also when it is added after a `label` attribute.
- `vk-chart-map` draws the new country when `region` changes, and the last one when it changes again before the first has loaded.
- `vk-map` keeps its markers when it is taken out of the page and put back.
- `vk-menu` items have their padding, hover and danger colour, and `.divider` and `.shortcut` their look, whether each has `slot="items"` or one wrapper holds them. The page's own styles win.
- `vk-command-palette` sends one `vk-close` when the `open` attribute goes away. Before, an extra `vk-open` came with it.
- `vk-lightbox` gives the focus back to where it was, also when `show()` runs while it is closing.

## [chat 0.2.0] - 2026-12-31

`@slopkit/chat` 0.2.0.

### Changed

- **Breaking:** the chat knows no other product any more. Cards for the tools of one product come from that product, and the host reads the session.
  - The cards for `mr_*`, `git_push_branch`, `spec_split_to_plans` and `memory_*` are gone; those tools show as plain rows until their product registers its cards. The cards for web search, web fetch, plans and subagents stay.
  - `setSession({ baseUrl, token })` no longer makes the element fetch `/v1/sessions/…`. Give it `context`, `git` and `diffs` as you have them, and `files: { list, read }` for the Files and Git panes. `requestSessionJson` and `sessionFileReader` are gone, and so are the `_rig/*` updates.
  - `acpChat({ agent })` is `acpChat({ meta: { agent } })`, and `cwd` is an option that defaults to `/`.
  - `finishTurn()` without an id ends every running turn.
- `@slopkit/chat`: any `mcp__<server>__<tool>` finds the card registered as `<server>_<tool>`, then the one registered as `<tool>`.

### Added

- `@slopkit/chat/cards` (`/chat/cards.js` on ui.slopkit.dev): `registerTool` and the parts the built-in cards are made of, for products that bring the cards of their own tools.

### Fixed

- `@slopkit/chat`: when the connection closes, a prompt that waits for its answer fails instead of waiting forever, and so does one sent afterwards. `acpChat().prompt()` rejects with "ACP socket closed".
- `@slopkit/chat`: an update the chat has nothing to show for, such as `available_commands_update`, no longer opens an empty running turn, so the next prompt is sent instead of queued.

## [0.2.0] - 2026-12-29

### Added

- Parts that SlopKit Pile had made for itself, now for every app:
  - `vk-output` (feedback): what a program writes, as it writes it. ANSI colours, progress bars that redraw their line, and a view that stays at the end until the reader scrolls up. `write()` takes pieces that end anywhere, also in the middle of a colour or a letter.
  - `vk-time-bar` (data-display): what happened over time, with a playhead. One thin strip, or a lane for each worker when it is dragged taller, with zoom, marks and the keyboard.
  - `vk-flow` (charts): the steps of a process as a graph with the state of each. It lays them out itself, from left to right or from top to bottom, whichever keeps the text readable.
  - `vk-question` (communication): one question that waits for a person, with answers to choose from and a note. The note stays when the same question arrives again.
  - `vk-preview-frame` (media): a running website inside the page, with an address bar and the width of a tablet or a phone. It opens only web addresses, and no page of its own origin.
- `vk-avatar face="builder"` draws a face from a name: the same name always gets the same one. `vk-time-bar` and `vk-flow` draw it for whoever works on a step, or that person's or agent's own `picture`.
- `vk-copy block` shows the text next to the button. Where the browser does not let the page copy, it selects the text and says so. Every `vk-copy` emits `vk-copy-error` then.
- `--vk-state-active`, `--vk-state-waiting` and `--vk-state-queued` colour the states in `vk-time-bar`, `vk-flow` and `vk-question`.
- `fonts/schibsted-grotesk.css`, `fonts/jetbrains-mono.css` and `fonts/bricolage-grotesque.css` in the npm package: `fonts.css` for one family.
- `@slopkit/chat` on npm, first as 0.1.0. React, Shiki and Pierre's packages are dependencies there, so it has 0.2 MB of JavaScript instead of the 16 MB on ui.slopkit.dev, and an app ships each of them once.

### Fixed

- `vk-avatar` shows new `initials` when they change.
- `import { registerTool } from '@slopkit/chat'` works as the README says. Its types had it, but the built module only defined the elements.

## [0.1.1] - 2026-12-29

### Fixed

- `@slopkit/ui/tokens.css` has the dark theme that `setTheme('dark')` and `<html data-vk-theme="dark">` turn on. In 0.1.0 it only followed the system preference. `slopkit-ui.css` was not affected.

## [0.1.0] - 2026-12-29

The first version on npmjs.org.

### Added

- `@slopkit/ui` on npm, for projects that bundle the components themselves: `import '@slopkit/ui/forms/vk-button.js'`. Each component comes with its own stylesheet (`forms/vk-button.css`, next to `tokens.css` and `fonts.css`), so one button costs 3.7 kB of JavaScript and 2.3 kB of CSS, gzipped, instead of the 15 kB stylesheet for every component. Types are included. CI bundles every component on its own and fails when one passes its size limit.
- New `vk-subscribe` (forms): email sign-up as the head of a letter (From and To rows, a figure on the top rule) or, with `variant="plain"`, a compact field and button. `frequency` adds a Right away / Once a day choice. It checks the address and emits `vk-submit`; the page sends the request and sets `status` and `error`.
- New `vk-comment-form` (communication): a composer for `vk-comment-thread`. It starts as one text field, shows name, email, submit and Post with GitHub on focus or text, and has a step for a one-time code from the email. `mode` covers new, reply and edit, and the text stays through errors, steps and attribute changes. Like `vk-subscribe` it only emits events, and passes a `website` trap field through.
- `--vk-color-primary-text`: the primary colour as text or a thin line, for themes whose primary only reads as a fill. Unset, components mix the primary with the text colour. `vk-avatar`, `vk-comment` and the two new components use it.
- `--vk-button-min-height` on `vk-button`, for touch targets.
- `packages/components` has unit tests: `npm install && npm test` there.

- Chat transcript tool cards: the agency tools show the values they were called with, not just their name. `mr_comment` renders the comment as Markdown and links the note; `memory_write` renders the file and its commit; `mr_update_description` shows which section it replaced and the new text; `mr_open_draft` links the draft and lists its files with their git status and `+/−` from the session; `memory_read`, `memory_grep`, `memory_list` show the file, the hits with matches marked, or the paths. `mr_set_status`, `mr_ask_human`, `mr_retype` draw GitLab scoped labels in two segments, and `mr_merge`, `git_push_branch`, `spec_split_to_plans`, `web_search`, `webfetch`, `todowrite`/`update_plan` and `task` have cards of their own. Long content stops after about six lines with a Show all button. OpenCode's hyphenated names (`mr-comment`) and MCP-prefixed names (`mcp__agency__mr_comment`) match the same cards. Links come from the tool's result (`webUrl`, `noteUrl`, `branchUrl`, `fileUrl`, `commitUrl`) and fall back to the session's project URL.
- Every open tool row has a `raw` toggle that swaps it for the call's input and output: the first level as a key-value table, nested values as syntax-coloured JSON, plain text as text. A tool with no card shows its input as that table when opened.

- Added SlopKit product themes (`slopkit`, `agency`, `analytics`, `cram`, `decoy`, `hunt`, `jetlag`, `pot`, `rig`, `stalker`): Community's neutrals, fonts and status colours with one product accent each. The accent is darkened in light mode and lightened in dark mode until it reads at 4.5:1 on every surface. `slopkit` uses Bricolage Grotesque for display, which the page loads itself. `contrastRatio(a, b)` is exported from `core/vk-theme-editor.js`.
- `slopkit_ui::head()` takes `blocking`: modules loaded with `blocking="render"` before the others, so the site chrome (`vk-navbar` and the avatar or button in its actions slot) is defined before the first paint. Without it the cross-document view transition fades into the bar's un-upgraded layout on every navigation, and the header jumps and blinks.
- Added the `slopkit-ui` Rust crate (`packages/topcoat`) for Topcoat apps. It is a `topcoat ui` registry with a typed `#[component]` wrapper for every documented `vk-*` tag (`topcoat ui add vk_button --registry slopkit-ui`): enum attributes become enums (`VkButtonVariant::Danger`), boolean attributes become `bool`, everything else passes through `attrs`, and content goes in as children. The palettes, including Community, are registry themes and a `Theme` enum. `slopkit_ui::head()` emits the stylesheet, a palette, the bundled fonts, the import map and the component modules, all served from the crate through Topcoat's asset bundler, with DOMPurify vendored, so a page loads nothing from ui.slopkit.dev or a CDN. `node rebuild.js` regenerates the wrappers and assets, and CI fails when they drift. Use it as a git dependency; `examples/community` shows a server-rendered sign-in form that works with and without JavaScript.

- Added the **Community** theme: near-black ground, sky blue `#5ab9fc` primary, Schibsted Grotesk with JetBrains Mono, sharp corners. Dark is its natural mode and its light mode uses the inverse values. Every text pair meets WCAG AA (4.5:1) in both modes, and borders, status fills and chart series meet 3:1. Pick it in the header palette picker or the theme editor, or link `themes/community.css`.
- Added bundled Schibsted Grotesk and JetBrains Mono font files (`fonts/`, SIL OFL 1.1), declared in `slopkit-ui.css`, so a page that bundles the library loads them without a font CDN.
- Added `themes/{preset}.css`: `node rebuild.js` writes every palette preset as a stylesheet.
- Added the `--vk-font-weight-heading` token (headings, page headers, Markdown headings) and the `--vk-chart-1` … `--vk-chart-6` series tokens for `vk-chart`, `vk-radar` and `vk-chart-map`. Both fall back to the previous values.
- `vk-input`, `vk-textarea`, `vk-select` and `vk-checkbox` accept a slotted native control in light DOM (`<vk-input label="Email"><input name="email" autocomplete="email"></vk-input>`): the component labels it (`<label for>`), links the hint or error with `aria-describedby` and marks it invalid, so a server-rendered `<form method="post">` posts it without JS and password managers see it. `slopkit-ui.css` keeps these visible, with fallback styles, before the element is defined.
- Without a slotted control those four are form-associated (`ElementInternals`): `name`, `value`, validity, reset, state restore and `<fieldset disabled>`, plus `autocomplete`, `minlength`, `maxlength`, `pattern`, `inputmode` and `autofocus` where they apply; Enter in a field submits its form.
- `vk-button`: `href` renders a link with button styling; `type="submit"` submits through a hidden native submitter, so `name`/`value`, `event.submitter`, `formaction`/`formmethod` and Enter-to-submit behave natively; a slotted native `<button>` or `<a>` keeps working without JS.
- New `vk-otp` (forms): one-time code entry over a single real input (`autocomplete="one-time-code"`), accepts a pasted code, keeps digits only by default, fires `vk-complete` and can `auto-submit`.
- New `vk-vote` (forms): a suggestion upvote with the arrow over the count, in four states (not voted, voted, `closed` with a lock, and a guest link to Sign in). It wraps a native `<button name="vote">` or `<a href>`, so it posts or navigates without JS, and fires a cancellable `vk-vote` first so a page can `fetch()` and toggle optimistically. `size="lg"` lays out as a row on a phone.
- New `vk-score` (forms): up and down buttons around a comment's score. At most one is pressed, pressing it again revokes it, and the down state uses the danger colour. Two native `<button name="score">` in light DOM post without JS; a cancellable `vk-score` event allows an optimistic update instead.
- `vk-table` accepts a server-rendered light-DOM `<table>` whose cells hold any markup (tags, buttons, avatars, forms). `slopkit-ui.css` styles it like the JSON table, including before upgrade and with JS off; `striped`, `striped-cols`, `hover` and `stack-sm` apply, stacked cells get `data-label` from the `<thead>` text, and rows with `aria-selected="true"` or `aria-current` are highlighted. Sorting stays JSON-mode only, and the author's rows are never moved or re-rendered.
- New `vk-board` and `vk-board-column` (data-display): a read-only board of light-DOM columns, each a heading (a status badge with its icon), a count and `<a href>` card links. Nothing drags. Columns scroll sideways when they don't fit and stack on a phone (`layout="scroll"` keeps the row), and without JS they wrap in a row. `vk-kanban` is still the drag-and-drop board.
- New `vk-room-message` (communication): a flat, read-only Matrix message with avatar, name, `<time datetime>`, reply quote, thread link, reactions, "(edited)", a `day` separator label and `continuation` for consecutive messages from one sender. The body is the server's already-sanitised `formatted_body` in light DOM: it renders without JS and the element never sanitises it again. `slopkit-ui.css` styles the common Matrix tags and hides `<mx-reply>` fallbacks.
- New `vk-reactions` (communication): read-only emoji and custom-emoji chips with counts, a "you reacted" state (`data-mine`) and a spoken label per chip such as "3 reactions with 👍, including yours".
- New `vk-comment-thread` and `vk-comment` (communication): nested replies written as child `<vk-comment>` elements, with guide lines, an indent cap (`max-indent`) past which a reply names the comment it answers, smaller indents on a phone, a `role-tag` (Admin), edited, deleted-member and removed states, an actions slot for a score and Reply link, and optional `collapsible` reply subtrees. Without JS the stylesheet shows the header, indents replies and keeps the cap.
- Added a labelled `role="alert"` error block to the chat transcript: a failed turn's `agent_message_chunk` marked `_meta.error`, and a `setItems` item with `kind: "error"`, now render their text as a distinct error block instead of an agent bubble.
- New `vk-markdown-editor` (editor): Write and Preview tabs, a formatting toolbar with Ctrl/Cmd+B, I, K and E shortcuts, and image uploads by drop, paste or picker with a placeholder in the text and a progress row per image. The slotted native `<textarea name>` posts without JS, and Preview renders through `vk-markdown`. Each upload fires a cancelable `vk-upload` event first so the page can refuse it or handle it; otherwise it POSTs to `upload-url` and expects JSON `{url}`.
- `vk-file-input`: `variant="inline"` is a one-line strip, and picked files are listed as rows with name, size, progress, done or error, and remove. `upload-url` uploads each file with progress (after the same cancelable `vk-upload` event), and `addFile`, `setProgress`, `setFileState` and `removeFile` drive the rows from JS. A slotted native `<input type="file" name>` still posts without JS.
- `vk-markdown` renders images (`![alt](url)`) and has a `source` property for raw markdown.
- `vk-badge`: an `icon` attribute and an `icon` slot lead the label with an icon, and `variant="muted"` is a quiet dashed badge (a Duplicate). Badges are square on sharp themes and pills on rounded ones; `dot` still works.
- `vk-callout`: status tones `neutral`, `accent`, `success`, `muted` and `danger` sit on the surface with a coloured rule on the left, and an `icon` attribute or `icon` slot adds a leading icon. `note`, `tip` and `important` are unchanged.
- `vk-navbar`: an `actions` slot at the end of the bar, the link with `aria-current="page"` underlined, an `<a slot="brand">` used as the brand link, a `label` for the nav, and a `vk-toggle` event from the menu button. Without JS the links wrap under the brand.
- `vk-sidebar` takes light-DOM `<a href>` links (with `<h3>` and `<hr>` to group them), marks the `aria-current` one with an accent rule on its left, and below the `strip` breakpoint (`--vk-breakpoint-sidebar` by default) becomes a horizontal scrolling strip. The header and collapse button only show with a `brand` slot or `collapsible`.
- `vk-segmented` link mode: `<a href aria-current="page">` children make a `<nav>` that switches by URL and works without JS. `wrap` lays many items out as separate chips over several lines, and `full` fills the row.
- `vk-tabs` link mode: with only `<a href>` children and no `labels`, it renders a `<nav>` without panels, marks the `aria-current` link, keeps the scroll strip, and shows a count from each link's `data-count`.
- New `vk-chip-select` (forms): a multi-select drawn as toggle chips. Each chip is a native checkbox inside a `<label>`, so a form posts every chosen value under one name (`project=pot&project=rig`) with JS on or off, and Tab and Space work natively. `max` blocks extra picks and announces why, `required` needs at least one, and `vk-change` reports `{ values, value, checked }`.
- `vk-combobox`: `inline` keeps the option list always open under the search field (the duplicate picker), options can be two-part with a mono `meta` key before the title (`#4  Attach a Roast review…`), and remote search through `vk-search` works in inline mode and keeps the chosen option on screen. It is form-associated (`name` posts the chosen value), and a slotted native `<select>` or radio `<label>`s serve as the no-JS fallback and become its options once defined.
- New `vk-sortable` (data-display): reorder table rows or list items by dragging a grip (mouse, pen or touch) or from the keyboard (Space or Enter picks up, arrows move, Escape cancels, Alt+arrows move directly), with each move announced. A hidden `<input name="order">` per row posts the new order in DOM order, `vk-reorder` reports `{ order, id, from, to }` and `auto-submit` submits after each move. Without JS, `data-sort-fallback` cells with `<button name="move" value="id:up">` let the server reorder. It works on a plain `<table>`, a `vk-table` slotted table and lists, and `data-sort-locked` pins a row.

### Fixed

- Every component works when it is the only one a page imports. `vk-button loading` showed no spinner, `vk-stat` and `vk-metric-cell` no icon, `vk-avatar` no fallback icon, and `vk-chat-bubble` and `vk-chat-history` no avatar or name style, unless the page also imported those elements.
- Webpack builds that include `vk-agent-chat` or `vk-mermaid` no longer fail or warn. `vk-agent-chat` uses a `<slopkit-chat>` the page has already defined instead of loading its own.
- `vk-button type="submit"` in a Lit template no longer moves the bindings that follow it. It added its hidden submitter while Lit was still counting the template's nodes; now it waits until it is in a document.
- `ui.slopkit.dev` sends CSS, JavaScript and pages compressed itself: `slopkit-ui.css` is 15 KB instead of 82 KB. Only Cloudflare compressed before, so anyone who reached the server directly got the full size.
- `vk-avatar` initials read at 4.5:1 or better in every bundled theme and with a light primary such as brass. They used the primary colour on its own tint, which was below 4.5:1 in most themes.
- `vk-comment`: the buttons and links in the actions row are 44px tall on touch screens and in narrow threads.
- Links in a `vk-comment` or `vk-room-message` body use `--vk-color-primary-text`, so they read on a light ground with a pale primary colour.
- `vk-comment`: plain text in the actions row lines up with the comment text. Only buttons, links and scores hang to the left by their padding.
- `vk-segmented` keeps the keyboard focus on the option just chosen. It rebuilt its buttons on every change.
- `vk-otp`: the hint no longer shifts when the first digit is typed, and a code set again after `value` was cleared fires `vk-complete` again.
- Chat: a Claude Code tool keeps its name after its first update. Claude Code's ACP adapter sends `name` only on the first `tool_call` and names the tool in `_meta.claudeCode.toolName` on later updates, which the chat did not read, so the update's title (the command, or a sentence such as "Read memory index") replaced the name and the row lost its card.
- Chat: rig's memory layer serves slopkit/mem as the MCP server `memory`, so its tools reach the transcript as `mcp__memory__read`, `write`, `grep` and `list`. They showed as plain file reads; they now get the memory cards, which read mem's text replies (`wrote <path>`, `path:line:text` grep lines, one page per line, and the redaction note).
- Chat: a collapsed shell command fills the row up to the chevron and fades only when it is cut off. It used to break at its first `&&` or `;` and fade a few words in, and a short command faded too.
- Chat: a tool whose harness sends its name only as the title keeps that name instead of being guessed from its input, so `memory_write` no longer shows as an edit.
- `slopkit-chat` Context pane: the context window, turn and tool call counts work. Turns and tool calls are counted from the transcript (a host-set `session.turns` or `session.tools` still wins), and an ACP `usage_update` (`{used, size}`) fills the meter. With no usage reported the pane says "not reported" instead of drawing an empty "0.0k / 128k" bar.
- `vk-source-code` takes the code language as `language`. `lang` still works as a deprecated alias, but it is the global attribute for the human language of the content, so `lang="html"` failed accessibility checks (axe `valid-lang`).
- `vk-chat-bubble` sets `role="listitem"` only inside a list (`ul`, `ol` or `role="list"`). A bubble on its own, or in `vk-chat-history`, no longer has a list item role without a list (axe `aria-required-parent`).
- Fixed `@attr` types in the doc blocks of `vk-progress` (`variant`, `size`), `vk-rating`, `vk-tooltip` and `vk-chat-bubble` (`size`), `vk-text` (`align`) and `vk-avatar` (`alt`): they were documented as booleans, so the docs, the agent skills and the generated wrappers offered a flag instead of the values.
- Fixed `vk-table` rendering unstyled: an unclosed `:not(` in its stylesheet dropped every rule after it.
- `vk-input` no longer indents its text by the empty prefix and suffix areas.
- `vk-table` with `stack-sm` no longer shows an empty card for the hidden fallback row when it stacks.
- The Files and Git trees no longer paint a finished read that belongs to the session the pane has left, so switching sessions cannot show the previous one's paths.
- Fixed the chat window failing to open when its stored `slopkit.chat.prefs` record is `null`: it now opens with the default window, or with the `side` and `theme` the host supplies.
- Fixed `<slopkit-chat>` reading back `autoscroll` as `true` after a `setAutoscroll` call made before the element mounts: the accessor now reports the value that was set.

### Changed

- The library serves DOMPurify itself (`/vendor/dompurify/purify.es.js`, 3.4.16 unchanged from npm) instead of importing it from cdn.jsdelivr.net. `vk-all.js` contacts no other host and loads when jsDelivr is down.
- The hosted `vk-all.js` is a bundle that imports 22 files instead of 178, so a page that loads it has its components sooner on a slow connection. Single files keep their addresses and share state with it. A class imported from a component file after `vk-all.js` is not the registered one: take that from `customElements.get()`.
- `slopkit_ui::head()` paints sooner on slow connections: it preloads what the `blocking` modules import, and loads the other modules with `fetchpriority="low"`. On a slow 4G page with a blocking avatar and button, first paint went from 1.37 s to 1.08 s.
- `packages/chat` is built with Vite 8: 1.3 s instead of 4.6 s, and the files are 5% smaller.
- A page opened again after a day no longer waits while the browser checks `slopkit-ui.css`, the themes and the fonts for changes: for one more day it shows its copy and fetches the new one in the background, so a style change can reach a returning visitor one page later. Modules are still checked first.

[Unreleased]: https://gitlab.techtailors.net/slopkit/ui/-/commits/main
[0.4.0]: https://www.npmjs.com/package/@slopkit/ui/v/0.4.0
[0.3.0]: https://www.npmjs.com/package/@slopkit/ui/v/0.3.0
[chat 0.2.0]: https://www.npmjs.com/package/@slopkit/chat/v/0.2.0
[0.2.0]: https://www.npmjs.com/package/@slopkit/ui/v/0.2.0
[0.1.1]: https://www.npmjs.com/package/@slopkit/ui/v/0.1.1
[0.1.0]: https://www.npmjs.com/package/@slopkit/ui/v/0.1.0
