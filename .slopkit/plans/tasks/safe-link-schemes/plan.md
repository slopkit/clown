---
title: Block javascript: URLs in vk-markdown and vk-link
status: status::draft
kind: task
---

# Block javascript: URLs in vk-markdown and vk-link

**What to build:** Markdown links and `vk-link` only accept `http:`, `https:`, `mailto:`, and relative paths. `javascript:`, `data:`, and other schemes never become `href`.

**Blocked by:** None. Can start immediately.

**Source:** 2026-09-19 security review. Finding M4. Repo: `slopkit/ui`. Tiny: one task, no epic.

## Files

- `packages/components/typography/vk-markdown.js`
- `packages/components` `vk-link` (same scheme helper)
- `packages/components/core/vk-theme-editor.js` — origin-check `postMessage` if it is a few lines in the same change; otherwise leave it.

## Acceptance

- [ ] `[x](javascript:alert(1))` renders without a javascript href.
- [ ] Shared helper is unit-tested.
- [ ] No exploit PoCs in the repo.

## Verify

- Existing component tests plus the new scheme cases.