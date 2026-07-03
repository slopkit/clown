#!/usr/bin/env node
/**
 * Build docs-data.js from @vk-component doc blocks in source + docs-demos.js.
 *
 * Regenerate: node rebuild.js
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const docsDir = dirname(fileURLToPath(import.meta.url));
const pkgRoot = join(docsDir, '..');

const { buildDocCatalog } = await import(
  pathToFileURL(join(pkgRoot, 'core/docs-catalog-builder.js')).href
);
const { DOC_CATEGORIES_META } = await import(
  pathToFileURL(join(docsDir, 'docs-categories.js')).href
);
const { DOC_DEMOS } = await import(
  pathToFileURL(join(docsDir, 'docs-demos.js')).href
);

const catalog = buildDocCatalog({
  pkgRoot,
  categories: DOC_CATEGORIES_META,
  demos: DOC_DEMOS,
});

const count = catalog.reduce((n, c) => n + c.components.length, 0);

const out = `/**
 * AUTO-GENERATED — do not edit. API from @vk-component doc blocks in source.
 * Regenerate: node rebuild.js
 *
 * Demos/variants: docs-demos.js · Category order: docs-categories.js
 */

/** @typedef {{ name: string, type?: string, default?: string, description?: string, values?: string[] }} DocAttr */
/** @typedef {{ name: string, detail?: string }} DocEvent */
/** @typedef {{ name: string, description?: string }} DocSlot */
/** @typedef {{ id: string, tag: string, title: string, description: string, modulePath?: string, moduleDir?: string, attributes?: DocAttr[], events?: DocEvent[], slots?: DocSlot[], example: string, demo?: string, init?: string, iframeDemo?: string, links?: { label: string, href: string }[], variantDemos?: { label: string, html?: string, iframe?: string }[] }} DocComponent */
/** @typedef {{ id: string, label: string, description: string, components: DocComponent[] }} DocCategory */

/** @type {DocCategory[]} */
export const DOC_CATEGORIES = ${JSON.stringify(catalog, null, 2)};

/** @returns {DocCategory|undefined} */
export function getCategory(id) {
  return DOC_CATEGORIES.find((c) => c.id === id);
}

/** @returns {DocComponent|undefined} */
export function getComponent(categoryId, componentId) {
  return getCategory(categoryId)?.components.find((c) => c.id === componentId);
}

export function getAllComponents() {
  return DOC_CATEGORIES.flatMap((cat) =>
    cat.components.map((comp) => ({ ...comp, categoryId: cat.id, categoryLabel: cat.label }))
  );
}

export function getComponentCount() {
  return ${count};
}
`;

writeFileSync(join(docsDir, 'docs-data.js'), out);
console.log(`wrote docs-data.js (${count} components from doc blocks)`);
