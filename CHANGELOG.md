# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Added the **Community** theme: near-black ground, sky blue `#5ab9fc` primary, Schibsted Grotesk with JetBrains Mono, sharp corners. Dark is its natural mode and its light mode uses the inverse values. Every text pair meets WCAG AA (4.5:1) in both modes, and borders, status fills and chart series meet 3:1. Pick it in the header palette picker or the theme editor, or link `themes/community.css`.
- Added bundled Schibsted Grotesk and JetBrains Mono font files (`fonts/`, SIL OFL 1.1), declared in `slopkit-ui.css`, so a page that bundles the library loads them without a font CDN.
- Added `themes/{preset}.css`: `node rebuild.js` writes every palette preset as a stylesheet.
- Added the `--vk-font-weight-heading` token (headings, page headers, Markdown headings) and the `--vk-chart-1` … `--vk-chart-6` series tokens for `vk-chart`, `vk-radar` and `vk-chart-map`. Both fall back to the previous values.
- Added a labelled `role="alert"` error block to the chat transcript: a failed turn's `agent_message_chunk` marked `_meta.error`, and a `setItems` item with `kind: "error"`, now render their text as a distinct error block instead of an agent bubble.

### Fixed

- Fixed `vk-table` rendering unstyled: an unclosed `:not(` in its stylesheet dropped every rule after it.
- The Files and Git trees no longer paint a finished read that belongs to the session the pane has left, so switching sessions cannot show the previous one's paths.
- Fixed the chat window failing to open when its stored `slopkit.chat.prefs` record is `null`: it now opens with the default window, or with the `side` and `theme` the host supplies.
- Fixed `<slopkit-chat>` reading back `autoscroll` as `true` after a `setAutoscroll` call made before the element mounts: the accessor now reports the value that was set.

[Unreleased]: https://gitlab.techtailors.net/slopkit/ui/-/commits/main
