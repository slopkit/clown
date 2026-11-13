# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Added a labelled `role="alert"` error block to the chat transcript: a failed turn's `agent_message_chunk` marked `_meta.error`, and a `setItems` item with `kind: "error"`, now render their text as a distinct error block instead of an agent bubble.

### Fixed

- Fixed the chat window failing to open when its stored `slopkit.chat.prefs` record is not a JSON object, such as `null` or an array: it now opens with the default window, or with the `side` and `theme` the host supplies.

[Unreleased]: https://gitlab.techtailors.net/slopkit/ui/-/commits/main
