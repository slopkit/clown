#!/usr/bin/env node
/**
 * Restore multiline @example, merge catalog attrs, add missing demos.
 * Run before rebuild.js when fixing doc blocks from git snapshot.
 */
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const pkg = join(root, 'packages/components');
const docsDir = join(pkg, 'docs');
const snapshotPath = join(dirname(fileURLToPath(import.meta.url)), '.catalog-snapshot.mjs');

const { parseVkComponentDocs, formatVkDocBlock, injectVkDocBlock } = await import(
  pathToFileURL(join(pkg, 'core/parse-component-docs.js')).href
);
const { scanComponentFiles } = await import(
  pathToFileURL(join(pkg, 'core/docs-catalog-builder.js')).href
);
const { DOC_CATEGORIES_META } = await import(
  pathToFileURL(join(docsDir, 'docs-categories.js')).href
);
const { DOC_DEMOS } = await import(
  pathToFileURL(join(docsDir, 'docs-demos.js')).href
);

writeFileSync(snapshotPath, execSync('git show a8100e6:packages/components/docs/docs-data.js', { cwd: root, encoding: 'utf8' }));
const { DOC_CATEGORIES: OLD_CATEGORIES } = await import(pathToFileURL(snapshotPath).href);
unlinkSync(snapshotPath);

/** @type {Record<string, object>} */
const demos = structuredClone(DOC_DEMOS);

/** @type {Map<string, object>} */
const oldByTag = new Map();
for (const cat of OLD_CATEGORIES) {
  for (const comp of cat.components) oldByTag.set(comp.tag, comp);
}

const DESCRIPTION_FIXES = {
  'vk-row': 'Flex row with configurable gap and alignment.',
};

/** @param {string} source @param {string} name */
function inferAttrType(source, name) {
  if (new RegExp(`:host\\(\\[${name}\\]\\)`).test(source)) return 'boolean';
  if (new RegExp(`hasAttribute\\(['"]${name}['"]\\)`).test(source)) return 'boolean';
  const camel = name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const idx = source.indexOf(`get ${camel}`);
  if (idx !== -1) {
    const slice = source.slice(idx, idx + 400);
    if (/hasAttribute\(|toggleAttribute\(/.test(slice)) return 'boolean';
    if (/parseInt\(this\.getAttribute/.test(slice)) return 'number';
    if (/parseFloat\(this\.getAttribute/.test(slice)) return 'number';
  }
  return 'string';
}

/** @param {import('./parse-component-docs.js').VkDocAttr} a */
function attrKey(a) {
  return a.name;
}

/** @param {import('../../docs/docs-data.js').DocAttr} a */
function fromCatalogAttr(a) {
  return {
    name: a.name,
    type: a.type || 'string',
    values: a.values || [],
    default: a.default ?? '',
    description: a.description || '',
  };
}

let updated = 0;
const tagToPath = scanComponentFiles(pkg);

for (const cat of DOC_CATEGORIES_META) {
  for (const tag of cat.tags) {
    const rel = tagToPath.get(tag);
    if (!rel) continue;
    const path = join(pkg, rel);

    const source = readFileSync(path, 'utf8');
    const doc = parseVkComponentDocs(source);
    if (!doc) continue;

    const old = oldByTag.get(tag);
    const id = tag.replace(/^vk-/, '');

    /** @type {Map<string, import('./parse-component-docs.js').VkDocAttr>} */
    const attrs = new Map(doc.attrs.map((a) => [a.name, a]));

    if (old) {
      for (const a of old.attributes || []) {
        if (a.name === '(default)') continue;
        if (!attrs.has(a.name)) attrs.set(a.name, fromCatalogAttr(a));
      }
      if (old.example) doc.example = old.example.trim();
    }

    const observed = source.match(/static observedAttributes = \[([^\]]*)\]/)?.[1];
    if (observed) {
      for (const name of [...observed.matchAll(/'([^']+)'/g)].map((m) => m[1])) {
        if (!attrs.has(name)) {
          attrs.set(name, {
            name,
            type: inferAttrType(source, name),
            values: [],
            default: '',
            description: '',
          });
        }
      }
    }

    doc.description = DESCRIPTION_FIXES[tag] || doc.description;
    doc.category = cat.id;
    doc.attrs = [...attrs.values()];

    if (old) {
      if (!demos[id]?.demo && old.demo) demos[id] = { ...demos[id], demo: old.demo };
      if (!demos[id]?.init && old.init) demos[id] = { ...demos[id], init: old.init };
      if (!demos[id]?.iframeDemo && old.iframeDemo) demos[id] = { ...demos[id], iframeDemo: old.iframeDemo };
      if (!demos[id]?.variantDemos && old.variantDemos) demos[id] = { ...demos[id], variantDemos: old.variantDemos };
    }

    const block = formatVkDocBlock(doc);
    writeFileSync(path, injectVkDocBlock(source, block));
    updated++;
  }
}

writeFileSync(
  join(docsDir, 'docs-demos.js'),
  `/** Live demo markup — keyed by component id. Edit demos here; API is in source doc blocks. */\nexport const DOC_DEMOS = ${JSON.stringify(demos, null, 2)};\n`,
);

console.log(`sync-docblocks: updated ${updated} components, ${Object.keys(demos).length} demos`);
