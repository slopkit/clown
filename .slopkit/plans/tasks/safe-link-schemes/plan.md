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

**Revision notes:** Witold asked for a library instead of a hand-written safe-URL
function, then for a CDN build. Both are in. The component code stays thin.

## Decision: validate with DOMPurify, load it from a CDN

Use **DOMPurify** (`cure53/DOMPurify`, Apache-2.0 OR MPL-2.0). It is the
industry-standard HTML sanitizer, actively maintained, and used almost
everywhere. The URL handling is the part we want: every URI-bearing attribute
(`a[href]` included) is checked against a deny-by-default scheme allowlist
before it is written, using the browser's own parser.

Why this beats a hand-written regex:

- It runs values through the browser's parser, so mixed case (`JaVaScRiPt:`),
  embedded tab/CR/LF, HTML entities, and other obfuscation resolve the way the
  browser resolves them. That is the exact class of bug our regex chased.
- It handles both sinks with one audited dependency: a single value for
  `vk-link` and the generated HTML for `vk-markdown`.
- A security team maintains it and it gets CVE attention. Our regex would not.

DOMPurify's default URL policy allows `http`, `https`, `mailto`, `tel`, `sms`,
`ftp`, `ftps`, `cid`, `xmpp`, `matrix`, plus relative paths and fragments, and
blocks `data:` on `<a>`. The review asked for `http`/`https`/`mailto`; the
defaults are a safe superset. We take the defaults. Pinning `ALLOWED_URI_REGEXP`
would put scheme logic back in our hands, which is what we are removing.

### How it loads

Load DOMPurify from a pinned CDN URL with a static import, next to the other
CDN dependencies (`core/vk-echarts-loader.js`, `core/vk-leaflet-loader.js`,
`core/vk-mermaid-loader.js`):

```js
import DOMPurify from 'https://cdn.jsdelivr.net/npm/dompurify@3.4.16/dist/purify.es.mjs';
```

- Pin the exact 3.x version at implementation time. Reproducible for a security
  control, and DOMPurify's `purify.es.mjs` is a single ESM file with no bare
  imports, so jsDelivr serves it directly (unlike mermaid, which needed esm.sh).
- An absolute URL import needs no importmap entry, so it works in any host page
  (demo, docs, theme editor, `docs/demos/*`, and consumer pages) with no change.
- The import is static, so the browser fetches DOMPurify before it runs the
  component module. There is no window where an unsafe `href` gets set, and the
  gate fails closed: if the CDN fetch fails, `vk-link` and `vk-markdown` never
  define and render no links. The cost is availability, and that it delays those
  two components' first render by one fetch.
- If offline use or a hard CDN dependency becomes a problem, the fallback is to
  vendor the same file under `packages/components/vendor/dompurify/` and change
  the import to a relative path. Not doing that now, per Witold.

This is deliberately different from the `core/vk-*-loader.js` files. Those
lazy-load optional libs and may resolve after render. DOMPurify is a security
gate, so it is a static import, loaded before the component runs.

## Changes

### 1. Thin glue in `core/vk-url-safe.js` (new)

The only code we write. No scheme matching:

- `safeUrl(value)`: returns the value when DOMPurify keeps it as an `href`,
  otherwise `''`. Runs the value through DOMPurify (single `<a href>` round trip,
  or `DOMPurify.isValidAttribute` if the pinned build exposes it, confirm when
  wiring it up) and reads back the surviving `href`. Returns `''` for empty or
  stripped input.
- `sanitizeHtml(html)`: `DOMPurify.sanitize` with an explicit small allowlist
  (`a`, `strong`, `em`, `code`, `pre`, `h1`..`h6`, `p`, `ul`, `ol`, `li`,
  `blockquote`, `hr`; attrs `href`, `target`, `rel`, `data-lang`). Used by
  `vk-markdown`.

Both live in one module so only components that render links pull DOMPurify into
the graph. Do not put this in `core/vk-utils.js`, which everything imports.

### 2. `typography/vk-link.js`

- `href = safeUrl(getAttribute('href'))`. When it returns `''`, render the label
  without an `<a>`, keep a `<span part="link">` so layout is unchanged, and set
  `data-vk-blocked` for styling and tests. Drop the current `href = '#'`
  fallback; that silent no-op hides the bug today.
- `external` detection stays as is.

### 3. `typography/vk-markdown.js`

- Keep `inlineMd()` as is. It runs `escapeHtml()` on text before the link regex,
  which stays useful.
- In `render()`, pass the generated HTML through `sanitizeHtml()` before
  `this._shadow.innerHTML = ...`. DOMPurify drops a `javascript:` href there and
  the label survives as text.
- `target`/`rel` our regex emits survive because they are in the allowlist.

### 4. `typography/vk-citation.js`

Same sink as `vk-link` (`url` attr to `href`, line 40). With the helper in place
this is one line, so fold it in.

### 5. Optional: theme-editor postMessage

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

- `packages/components/core/vk-url-safe.js` (new, DOMPurify glue)
- `packages/components/typography/vk-link.js` (use `safeUrl`, blocked rendering)
- `packages/components/typography/vk-markdown.js` (sanitize generated HTML)
- `packages/components/typography/vk-citation.js` (use `safeUrl`)
- `packages/components/core/vk-theme-editor.js` (optional, see above)

## Acceptance

- [ ] No hand-written scheme matching anywhere. The `href` gate is DOMPurify.
- [ ] DOMPurify loads from a pinned CDN URL with a static import. Version noted
      in the plan and in a comment at the import.
- [ ] `vk-link` allows `http`, `https`, `mailto`, relative paths, and fragments;
      a `javascript:` value (any case, with or without embedded tab/CR) renders
      no anchor and sets `data-vk-blocked`.
- [ ] `vk-markdown` link syntax with a `javascript:` target renders the label as
      text, not an anchor. Allowed links render as before, `target`/`rel`
      included.
- [ ] `vk-citation` uses the same helper.
- [ ] `node rebuild.js` produces no diff.

## Verify

- Manual: `node serve.js packages/components`, then the docs pages for `vk-link`,
  `vk-markdown`, and `vk-citation`. Confirm normal links, external icons, and
  mailto still work, and that a `javascript:` link renders as plain text with
  `data-vk-blocked`.
- No automated test runner: the repo has none, and DOMPurify's ESM/CDN import
  does not resolve in plain Node. Verification is manual for now. If the team
  wants a runner later, `jsdom` plus `node --test` is the follow-up, with
  DOMPurify pulled from `node_modules` for the test only.
- If postMessage hardening lands: open the theme editor and confirm the preview
  still applies theme edits and color mode live.
