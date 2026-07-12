/**
 * Lazy component loading for the docs SPA.
 * Maps vk-* tags to category barrels from docs-categories.js.
 */
import { DOC_CATEGORIES_META } from './docs-categories.js';

/** @type {Record<string, string>} */
export const TAG_TO_CATEGORY = Object.fromEntries(
  DOC_CATEGORIES_META.flatMap((cat) => cat.tags.map((tag) => [tag, cat.id])),
);

/** Categories required for docs chrome (nav, examples, API tables, header icon). */
export const DOCS_SHELL_CATEGORIES = ['navigation', 'typography', 'data-display', 'media'];

const loadedCategories = new Set();

/** @param {string | null | undefined} categoryId */
export function ensureCategory(categoryId) {
  if (!categoryId || loadedCategories.has(categoryId)) return Promise.resolve();
  loadedCategories.add(categoryId);
  return import(`@slopkit-ui/${categoryId}.js`);
}

export function ensureDocsShell() {
  return Promise.all(DOCS_SHELL_CATEGORIES.map(ensureCategory));
}

const VK_TAG_RE = /<(vk-[a-z0-9-]+)\b/g;

/** @param {string} html */
export function extractVkTags(html) {
  /** @type {Set<string>} */
  const tags = new Set();
  const src = String(html);
  let match;
  while ((match = VK_TAG_RE.exec(src)) !== null) tags.add(match[1]);
  return tags;
}

/** @param {Iterable<string>} tags */
export function ensureTags(tags) {
  /** @type {Set<string>} */
  const categories = new Set();
  for (const tag of tags) {
    const cat = TAG_TO_CATEGORY[tag];
    if (cat) categories.add(cat);
  }
  return Promise.all([...categories].map(ensureCategory));
}

/** @param {import('./docs-data.js').DocComponent | null | undefined} comp */
export function collectComponentHtml(comp) {
  if (!comp) return '';
  /** @type {(string | undefined)[]} */
  const parts = [comp.example, comp.demo, comp.iframeDemo];
  if (comp.variantDemos?.length) {
    for (const section of comp.variantDemos) {
      parts.push(section.html, section.iframe);
    }
  }
  return parts.filter(Boolean).join('\n');
}

/**
 * Load docs shell + route category + any extra categories referenced in demo HTML.
 * @param {import('./docs-data.js').DocComponent | null | undefined} comp
 * @param {string | null | undefined} categoryId
 */
export function ensureComponent(comp, categoryId) {
  const tasks = [ensureDocsShell()];
  if (categoryId) tasks.push(ensureCategory(categoryId));
  if (comp) tasks.push(ensureTags(extractVkTags(collectComponentHtml(comp))));
  return Promise.all(tasks);
}
