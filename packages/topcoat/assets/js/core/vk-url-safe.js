/**
 * URL + HTML sanitizing glue for link-bearing components (`vk-link`,
 * `vk-citation`, `vk-markdown`).
 *
 * The URL gate is DOMPurify's deny-by-default URI policy. No hand-written
 * scheme matching lives here; DOMPurify checks every URI attribute through the
 * browser's own parsing rules, so mixed case, embedded tab/CR/LF, control
 * characters, and HTML entities all resolve the way the browser resolves them.
 *
 * DOMPurify is a security gate, so unlike the optional `core/vk-*-loader.js`
 * libraries it is a *static* import: it is fetched before the component module
 * runs, and the gate fails closed (a failed fetch means no
 * `vk-link`/`vk-citation`/`vk-markdown` at all rather than unguarded hrefs).
 *
 * Pin: DOMPurify 3.4.16 (Apache-2.0 OR MPL-2.0), `dist/purify.es.mjs` from the
 * npm package unchanged. It is named `.js` so every server sends a JavaScript
 * MIME type. `tests/vk-url-safe.test.js` checks its hash.
 */
import DOMPurify from '@slopkit/vendor/dompurify/purify.es.js';

/** Tags `vk-markdown`'s parser can emit; everything else is dropped. */
const MARKDOWN_ALLOWED_TAGS = [
  'a', 'strong', 'em', 'code', 'pre',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'ul', 'ol', 'li', 'blockquote', 'hr', 'img',
];

/** Attributes kept on the generated markup. */
const MARKDOWN_ALLOWED_ATTR = ['href', 'target', 'rel', 'data-lang', 'src', 'alt', 'loading'];

/** Read back the href the HTML parser would produce for `raw` in an attribute. */
function decodeHref(raw) {
  // Only `"` can break out of the quoted attribute; `<`/`>` stay literal there.
  const dirty = `<a href="${raw.replace(/"/g, '&quot;')}"></a>`;
  const clean = DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['a'],
    ALLOWED_ATTR: ['href'],
    RETURN_DOM: true,
  });
  const a = clean.querySelector('a[href]');
  return a ? a.getAttribute('href') : null;
}

/**
 * Return `value` when DOMPurify accepts it as an `<a href>`, otherwise `''`.
 *
 * The value is checked twice: on the string as given, then on the form the
 * browser's HTML parser would produce for it. The first check closes
 * control-character/whitespace obfuscation (which the URL parser collapses);
 * the second closes HTML-entity obfuscation. Either failing drops the URL.
 * `http`/`https`/`mailto`/…, relative paths, and fragments pass; `javascript:`,
 * `data:`, and other bogus schemes are rejected.
 *
 * Callers must still escape the returned value when writing it into markup
 * (all current callers do).
 */
export function safeUrl(value) {
  if (value == null) return '';
  const raw = String(value).trim();
  if (!raw) return '';
  if (!DOMPurify.isValidAttribute('a', 'href', raw)) return '';
  const decoded = decodeHref(raw);
  if (decoded == null || !DOMPurify.isValidAttribute('a', 'href', decoded)) return '';
  return raw;
}

/**
 * Sanitize the HTML `vk-markdown` generated from markdown source. Unsafe hrefs
 * are dropped by DOMPurify's URI policy; anchors left without an href are then
 * unwrapped so a rejected link renders as plain text, not a dead `<a>`. Anything
 * outside the markdown allowlist above is removed too.
 */
export function sanitizeHtml(html) {
  if (!html) return '';
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: MARKDOWN_ALLOWED_TAGS,
    ALLOWED_ATTR: MARKDOWN_ALLOWED_ATTR,
    RETURN_DOM: true,
  });
  clean.querySelectorAll('a:not([href])').forEach((a) => a.replaceWith(...a.childNodes));
  return clean.innerHTML;
}
