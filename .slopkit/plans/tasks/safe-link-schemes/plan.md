---
title: Block javascript: URLs in vk-markdown and vk-link
status: status::draft
kind: task
---

# Block javascript: URLs in vk-markdown and vk-link

**What to build:** URLs that reach `href` from `vk-link` (`href` attr) and
`vk-markdown` (markdown link syntax) must pass a scheme allowlist. Everything
that is not an allowed scheme, a relative path, or a fragment is dropped before
it is written to the DOM.

**Blocked by:** None. Can start immediately.

**Source:** 2026-09-19 security review. Finding M4. Repo: `slopkit/ui`. Tiny:
one task, no epic.

**Revision note (this version):** Witold asked us not to write our own safe-URL
function. The previous draft hand-rolled scheme stripping and matching in
`core/vk-utils.js`. That logic is gone. We use DOMPurify instead and keep the
component code thin.

## Decision: validate with DOMPurify, do not hand-roll

Use **DOMPurify** (`cure53/DOMPurify`, Apache-2.0 OR MPL-2.0). It is the
industry-standard HTML sanitizer, actively maintained, and used almost
everywhere. Its URL handling is the part we want: every URI-bearing attribute
(including `a[href]`) is checked against a deny-by-default scheme allowlist
before it is written, using the browser's own parser.

Why this beats a hand-written regex:

- It runs values through the browser's parser, so mixed case (`JaVaScRiPt:`),
  embedded tab/CR/LF, HTML entities, and other obfuscation resolve the same way
  the browser resolves them. That is the exact class of bug our regex kept
  trying to chase.
- It handles both sinks with one audited dependency: a single value for
  `vk-link` and the generated HTML for `vk-markdown`.
- It is maintained by a security team and gets CVE attention. Our regex would
  not.

DOMPurify's default URL policy allows `http`, `https`, `mailto`, `tel`, `sms`,
`ftp`, `ftps`, `cid`, `xmpp`, `matrix`, plus relative paths and fragments, and
blocks `data:` on `<a>`. The security review asked for `http`/`https`/`mailto`.
The defaults are a superset, and a safe one. Taking the defaults is the
recommended path (Witold to confirm). If we need the narrower set, pin
`ALLOWED_URI_REGEXP` in the config, but that reopens the "we are writing scheme
logic" question, so I would rather not.

### How it loads (this matters)

The gate has to be synchronous. If DOMPurify is fetched at render time, there is
a window where an unsafe `href` could be set before the check resolves. So:

- **Vendor** a pinned DOMPurify ESM build into the repo at
  `packages/components/vendor/dompurify/purify.es.mjs` and import it with a
  static `import`. The module graph loads DOMPurify before the component runs,
  so the check is never skipped or delayed.
- Vendoring also keeps the repo's no-build-step promise: no `npm install`
  needed, works offline, works for anyone who drops the folder in, and no
  runtime CDN dependency for a security control.
- Note the version, source URL, and license in a small `vendor/dompurify/README.md`
  and keep DOMPurify's license header in the file.

This is different from the existing `core/vk-*-loader.js` files. Those lazy-load
optional heavy libs (ECharts, Leaflet, mermaid) and may resolve after render.
DOMPurify is a security gate, so it is imported statically, not loaded on demand.

## Changes

### 1. Vendor DOMPurify

- `packages/components/vendor/dompurify/purify.es.mjs` (pinned, e.g. 3.2.x, from
  `https://cdn.jsdelivr.net/npm/dompurify@<version>/dist/purify.es.mjs`).
- `packages/components/vendor/dompurify/README.md` with version, source, hash,
  license.

### 2. Thin glue in `core/vk-url-safe.js` (new)

The only code we write. No scheme matching:

- `safeUrl(value)`: returns the value when DOMPurify keeps it as an `href`,
  otherwise `''`. Runs the value through DOMPurify (single `<a href>` round trip,
  or `DOMPurify.isValidAttribute` if the pinned build exposes it, confirm when
  vendoring) and reads back the surviving `href`. Returns `''` when it was
  stripped or the input is empty.
- `sanitizeHtml(html)`: `DOMPurify.sanitize` with an explicit small allowlist
  (`a`, `strong`, `em`, `code`, `pre`, `h1`..`h6`, `p`, `ul`, `ol`, `li`,
  `blockquote`, `hr`; attrs `href`, `target`, `rel`, `data-lang`). Used by
  `vk-markdown`.

Both live in one module so only components that render links pull DOMPurify into
the graph. Do not put it in `core/vk-utils.js`, which everything imports.

### 3. `typography/vk-link.js`

- `href = safeUrl(getAttribute('href'))`. When it returns `''`, render the label
  without an `<a>`, keep a `<span part="link">` so layout is unchanged, and set
  `data-vk-blocked` for styling and tests. Drop the current `href = '#'`
  fallback; that silent no-op is what hides the bug today.
- `external` detection stays as is.

### 4. `typography/vk-markdown.js`

- Keep `inlineMd()` as is. It already runs `escapeHtml()` on text before the
  link regex, which stays useful.
- In `render()`, pass the generated HTML through `sanitizeHtml()` before
  `this._shadow.innerHTML = ...`. DOMPurify drops a `javascript:` href at that
  point; the label survives as text.
- `target`/`rel` our regex emits survive because they are in the allowlist.

### 5. `typography/vk-citation.js` (fold in, pending answer)

Same sink as `vk-link` (`url` attr to `href`, line 40). With the helper in place
this is one line. Fold it in unless Witold wants a separate task.

### 6. Optional: theme-editor postMessage

Only if it stays a few lines. `core/vk-theme-editor.js` posts with
`targetOrigin: '*'` and `subscribeThemePreview()` accepts any sender. Tighten to
`window.location.origin` (fall back to `'*'` when origin is `null`, e.g.
`file://`) and require `e.source === window.parent`. The preview iframe is
same-origin, and `docs-app.js` already uses the source-comparison pattern. Split
out if it grows or breaks the preview.

### Not in this task

Media `src` attributes (`vk-image`, `vk-audio`, `vk-lightbox`, `vk-avatar`) are
a different sink with different rules. Out of scope.

## Files

- `packages/components/vendor/dompurify/purify.es.mjs` (new, vendored)
- `packages/components/vendor/dompurify/README.md` (new)
- `packages/components/core/vk-url-safe.js` (new, DOMPurify glue)
- `packages/components/typography/vk-link.js` (use `safeUrl`, blocked rendering)
- `packages/components/typography/vk-markdown.js` (sanitize generated HTML)
- `packages/components/typography/vk-citation.js` (fold in, pending answer)
- `packages/components/core/vk-theme-editor.js` (optional, see above)

## Acceptance

- [ ] No hand-written scheme matching anywhere. The `href` gate is DOMPurify.
- [ ] `vk-link` allows `http`, `https`, `mailto`, relative paths, and fragments;
      a `javascript:` value (any case, with or without embedded tab/CR) renders
      no anchor and sets `data-vk-blocked`.
- [ ] `vk-markdown` link syntax with a `javascript:` target renders the label as
      text, not an anchor. Allowed links render as before, `target`/`rel`
      included.
- [ ] DOMPurify is vendored, pinned, statically imported, and documented
      (version, source, license).
- [ ] Tests cover allowed vs rejected schemes and an obfuscated (`java\tscript:`)
      case. Scheme-level cases only. No working payloads, no exploit PoCs.
- [ ] `node rebuild.js` produces no diff.

## Verify

- Manual: `node serve.js packages/components`, then the docs pages for `vk-link`
  and `vk-markdown`. Confirm normal links, external icons, and mailto still work,
  and that a `javascript:` link is blocked.
- Tests: depends on the open question below (no test runner exists today).
- If postMessage hardening lands: open the theme editor and confirm the preview
  still applies theme edits and color mode live.

## Open questions

1. Library: DOMPurify, as above. Confirm, and confirm we take DOMPurify's default
   URL allowlist (adds `tel`/`sms`/`ftp` over the review's `http`/`https`/`mailto`)
   rather than pinning a narrower regex.
2. Vendoring DOMPurify into `packages/components/vendor/`. OK, or do you want a
   different mechanism given there is no dependency system today?
3. Blocked link rendering: plain text without an anchor (default above) or an
   anchor with the `href` omitted?
4. Fold `vk-citation` in, or separate task?
5. Tests. There is no runner in the repo and DOMPurify needs a DOM. Options: add
   `jsdom` as a dev dependency and run `node --test` (the repo's first dev dep
   plus a lockfile), add a small browser check page, or leave automated tests out
   and rely on manual verification. Which?
6. Theme-editor postMessage hardening in this MR or its own task?
