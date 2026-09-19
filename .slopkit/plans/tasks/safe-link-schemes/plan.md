---
title: Block javascript: URLs in vk-markdown and vk-link
status: status::draft
kind: task
---

# Block javascript: URLs in vk-markdown and vk-link

**What to build:** URLs that reach `href` from `vk-link` (`href` attr) and
`vk-markdown` (markdown link syntax) must pass a scheme allowlist. Everything
that is not `http:`, `https:`, `mailto:`, a relative path, or a fragment is
dropped before it is written to the DOM.

**Blocked by:** None. Can start immediately.

**Source:** 2026-09-19 security review. Finding M4. Repo: `slopkit/ui`. Tiny:
one task, no epic.

## Approach

### 1. Shared helper in `core/vk-utils.js`

Add `safeUrl(value)` next to `escapeHtml()`: returns the value when it may
become an `href`, otherwise `''`.

- Strip ASCII tab, LF, and CR first, then trim. URL parsers drop those
  characters, so a scheme with them embedded still resolves as that scheme.
  This check has to happen before the scheme match, or it is bypassable.
- Reject the whole value if it still contains any other C0 control character.
- If the value matches `^[A-Za-z][A-Za-z0-9+.-]*:` (after normalization),
  lowercase the scheme and allow only `http`, `https`, `mailto`. Unknown
  schemes are denied by default, so future schemes are opt-in.
- No scheme match means relative (`/docs/x.html`, `page.html`, `#anchor`,
  `//host/path`) — allowed, since the page's own scheme is applied by the
  browser and cannot become `javascript:`.
- Values that are not valid schemes but contain stray characters are treated
  as relative, matching how the URL parser treats them.

Note on ordering in `vk-markdown`: `inlineMd()` runs `escapeHtml()` before the
link regex. Keep it that way — entity-obfuscated schemes then land in the
output as literal text and the HTML parser does not decode them a second time.

### 2. Call sites

- `typography/vk-link.js`: `href = safeUrl(getAttribute('href'))`. When the
  helper returns `''`, render the label without an `<a>` (no `href="#"`
  fallback — that is the silent no-op that hides this bug today). Keep the slot
  in a `<span part="link">` so layout is unchanged, and mark it
  `data-vk-blocked` for styling and tests. `external` detection stays as is.
- `typography/vk-markdown.js`: in `inlineMd()`, run the link target through
  `safeUrl()`; when blocked, emit the escaped label as plain text instead of an
  anchor.

### 3. Optional, only if it stays a few lines

`core/vk-theme-editor.js` posts theme payloads with `targetOrigin: '*'` and
`subscribeThemePreview()` accepts any sender. Tighten both: post to
`window.location.origin` (fall back to `'*'` when the origin is `null`, e.g.
`file://`) and require `e.source === window.parent` in the listener. The
preview iframe is same-origin (`./index.html?theme-preview=1`), and
`docs-app.js:901` already uses the source-comparison pattern. If this grows past
a few lines or breaks the preview flow, split it into its own task.

### Explicitly not in this task

- `typography/vk-citation.js:40` has the same class of issue (`url` attr →
  `href`). One line with the shared helper — either fold it in or give it its
  own task; asking Witold.
- Media `src` attributes (`vk-image`, `vk-audio`, `vk-lightbox`,
  `vk-avatar`) are a different sink with different rules. Out of scope.

## Files

- `packages/components/core/vk-utils.js` — `safeUrl()` + doc comment.
- `packages/components/typography/vk-link.js` — use helper, blocked rendering.
- `packages/components/typography/vk-markdown.js` — use helper in `inlineMd()`.
- `packages/components/test/safe-url.test.mjs` — helper cases (new dir).
- `packages/components/core/vk-theme-editor.js` — optional, see above.
- `packages/components/package.json` — `test` script, if we adopt `node --test`.

## Acceptance

- [ ] `safeUrl()` allows `http:`, `https:`, `mailto:`, relative paths, and
      fragments; returns `''` for every other scheme, including mixed case and
      schemes with tab/CR embedded. Unknown schemes are denied by default.
- [ ] No rejected value reaches an `href` in `vk-link` or `vk-markdown`; a
      blocked `vk-link` renders no anchor and carries `data-vk-blocked`.
- [ ] A blocked markdown link renders its label as text, not as an anchor.
- [ ] Existing allowed links render exactly as before, `external` indicator
      included.
- [ ] Helper is covered by unit tests; `node --test packages/components/test`
      passes.
- [ ] Tests use scheme-level cases (allowed / rejected scheme, obfuscation
      shape). No working payloads, no exploit PoCs anywhere in the repo.
- [ ] `node rebuild.js` produces no diff (no doc block changes).

## Verify

- `node --test packages/components/test` (add `"test": "node --test test"` to
  `packages/components/package.json` so `npm test` works from there).
- Manual: `node serve.js packages/components` → docs pages for `vk-link` and
  `vk-markdown`; confirm normal links, external icons, and mailto still work.
- If the postMessage hardening lands: open the theme editor, confirm the
  preview iframe still applies theme edits and color mode live.

## Open questions (asked on the MR, plan stays draft until answered)

1. Allowlist confirmed as `http` / `https` / `mailto` + relative + fragment —
   add `tel:`?
2. Blocked link rendering: plain text without an anchor (default above) or an
   anchor with the `href` omitted?
3. Fold `vk-citation` into this change, or separate task?
4. Theme-editor postMessage hardening in this MR or its own task?
5. No test runner exists in the repo today. Is a `node --test` script plus a CI
   job in scope, or keep tests local-only?
