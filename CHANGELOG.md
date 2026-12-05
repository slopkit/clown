# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Added the `slopkit-ui` Rust crate (`packages/topcoat`) for Topcoat apps. It is a `topcoat ui` registry with a typed `#[component]` wrapper for every documented `vk-*` tag (`topcoat ui add vk_button --registry slopkit-ui`): enum attributes become enums (`VkButtonVariant::Danger`), boolean attributes become `bool`, everything else passes through `attrs`, and content goes in as children. The palettes, including Community, are registry themes and a `Theme` enum. `slopkit_ui::head()` emits the stylesheet, a palette, the bundled fonts, the import map and the component modules, all served from the crate through Topcoat's asset bundler, with DOMPurify vendored, so a page loads nothing from ui.slopkit.dev or a CDN. `node rebuild.js` regenerates the wrappers and assets, and CI fails when they drift. Use it as a git dependency; `examples/community` shows a server-rendered sign-in form that works with and without JavaScript.

- Added the **Community** theme: near-black ground, sky blue `#5ab9fc` primary, Schibsted Grotesk with JetBrains Mono, sharp corners. Dark is its natural mode and its light mode uses the inverse values. Every text pair meets WCAG AA (4.5:1) in both modes, and borders, status fills and chart series meet 3:1. Pick it in the header palette picker or the theme editor, or link `themes/community.css`.
- Added bundled Schibsted Grotesk and JetBrains Mono font files (`fonts/`, SIL OFL 1.1), declared in `slopkit-ui.css`, so a page that bundles the library loads them without a font CDN.
- Added `themes/{preset}.css`: `node rebuild.js` writes every palette preset as a stylesheet.
- Added the `--vk-font-weight-heading` token (headings, page headers, Markdown headings) and the `--vk-chart-1` … `--vk-chart-6` series tokens for `vk-chart`, `vk-radar` and `vk-chart-map`. Both fall back to the previous values.
- `vk-input`, `vk-textarea`, `vk-select` and `vk-checkbox` accept a slotted native control in light DOM (`<vk-input label="Email"><input name="email" autocomplete="email"></vk-input>`): the component labels it (`<label for>`), links the hint or error with `aria-describedby` and marks it invalid, so a server-rendered `<form method="post">` posts it without JS and password managers see it. `slopkit-ui.css` keeps these visible, with fallback styles, before the element is defined.
- Without a slotted control those four are form-associated (`ElementInternals`): `name`, `value`, validity, reset, state restore and `<fieldset disabled>`, plus `autocomplete`, `minlength`, `maxlength`, `pattern`, `inputmode` and `autofocus` where they apply; Enter in a field submits its form.
- `vk-button`: `href` renders a link with button styling; `type="submit"` submits through a hidden native submitter, so `name`/`value`, `event.submitter`, `formaction`/`formmethod` and Enter-to-submit behave natively; a slotted native `<button>` or `<a>` keeps working without JS.
- New `vk-otp` (forms): one-time code entry over a single real input (`autocomplete="one-time-code"`), accepts a pasted code, keeps digits only by default, fires `vk-complete` and can `auto-submit`.
- Added a labelled `role="alert"` error block to the chat transcript: a failed turn's `agent_message_chunk` marked `_meta.error`, and a `setItems` item with `kind: "error"`, now render their text as a distinct error block instead of an agent bubble.

### Fixed

- Fixed `@attr` types in the doc blocks of `vk-progress` (`variant`, `size`), `vk-rating`, `vk-tooltip` and `vk-chat-bubble` (`size`), `vk-text` (`align`) and `vk-avatar` (`alt`): they were documented as booleans, so the docs, the agent skills and the generated wrappers offered a flag instead of the values.
- Fixed `vk-table` rendering unstyled: an unclosed `:not(` in its stylesheet dropped every rule after it.
- `vk-input` no longer indents its text by the empty prefix and suffix areas.
- The Files and Git trees no longer paint a finished read that belongs to the session the pane has left, so switching sessions cannot show the previous one's paths.
- Fixed the chat window failing to open when its stored `slopkit.chat.prefs` record is `null`: it now opens with the default window, or with the `side` and `theme` the host supplies.
- Fixed `<slopkit-chat>` reading back `autoscroll` as `true` after a `setAutoscroll` call made before the element mounts: the accessor now reports the value that was set.

[Unreleased]: https://gitlab.techtailors.net/slopkit/ui/-/commits/main
