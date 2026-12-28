#!/usr/bin/env node
/**
 * Generate agent skill markdown from @vk-component doc blocks in source files.
 *
 * Output layout:
 *   categories/{category}/{category}.md
 *   categories/{category}/{tag}.md
 *
 *   node rebuild.js
 *   node .agents/skills/slopkit-ui/scripts/sync-skills.mjs
 *   node packages/components/docs/build-docs-data.mjs
 */
import { writeFileSync, mkdirSync, readdirSync, readFileSync, unlinkSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skillDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(skillDir, '../../..');
const catRoot = join(skillDir, 'categories');
const legacyCompDir = join(skillDir, 'components');
const PKG = 'packages/components';

const { parseVkComponentDocs, renderComponentSkillMd } = await import(
  pathToFileURL(join(root, PKG, 'core/parse-component-docs.js')).href
);
const { DOC_CATEGORIES_META } = await import(
  pathToFileURL(join(root, PKG, 'docs/docs-categories.js')).href
);
const { DOC_DEMOS } = await import(
  pathToFileURL(join(root, PKG, 'docs/docs-demos.js')).href
);

/** @type {Map<string, { tag: string, rel: string, category: string }>} */
const byTag = new Map();
for (const cat of DOC_CATEGORIES_META) {
  for (const tag of cat.tags) {
    byTag.set(tag, { tag, rel: '', category: cat.id });
  }
}

for (const dir of readdirSync(join(root, PKG))) {
  const base = join(root, PKG, dir);
  try {
    for (const f of readdirSync(base)) {
      if (!f.startsWith('vk-') || !f.endsWith('.js') || f === 'vk-all.js') continue;
      const tag = f.replace(/\.js$/, '');
      const entry = byTag.get(tag);
      if (entry) entry.rel = `${dir}/${f}`;
    }
  } catch { /* skip */ }
}

// "demo": the tag is on the docs app's home page or theme editor preview.
const DEMO_FILES = ['apps/docs/src/components/PreviewCard.astro', 'apps/docs/src/components/Showcase.astro'];
const demoHtml = DEMO_FILES.filter((f) => existsSync(join(root, f)))
  .map((f) => readFileSync(join(root, f), 'utf8'))
  .join('\n');
const demoTags = new Set([...demoHtml.matchAll(/<(vk-[a-z0-9-]+)/g)].map((m) => m[1]));
const bundledTags = new Set([...byTag.keys()].filter((t) => byTag.get(t).rel));

/** @type {Set<string>} */
const mdTags = new Set();
const docsComponentsDir = join(root, 'docs/components');
if (existsSync(docsComponentsDir)) {
  for (const f of readdirSync(docsComponentsDir)) {
    if (!f.endsWith('.md')) continue;
    const text = readFileSync(join(docsComponentsDir, f), 'utf8');
    for (const m of text.matchAll(/^## (vk-[a-z0-9-]+)/gm)) mdTags.add(m[1]);
  }
}

/** @type {Map<string, { tag: string, demo?: string, variantDemos?: unknown, init?: string, iframeDemo?: string }>} */
const docsMeta = new Map();
for (const cat of DOC_CATEGORIES_META) {
  for (const tag of cat.tags) {
    const id = tag.replace(/^vk-/, '');
    docsMeta.set(tag, { tag, ...DOC_DEMOS[id] });
  }
}

function formatWhere(tag) {
  const comp = docsMeta.get(tag);
  const parts = ['src'];
  if (bundledTags.has(tag)) parts.push('bundle');
  if (demoTags.has(tag)) parts.push('demo');
  if (comp) {
    const docBits = ['api', 'example'];
    if (comp.demo || comp.variantDemos) docBits.push('live');
    if (comp.variantDemos) docBits.push('variants');
    if (comp.init) docBits.push(`init:${comp.init}`);
    if (comp.iframeDemo) docBits.push('iframe');
    parts.push(`docs(${docBits.join(',')})`);
  }
  if (mdTags.has(tag)) parts.push('docs-md');
  parts.push('skill');
  return parts.join(' · ');
}

mkdirSync(catRoot, { recursive: true });

/** @type {Map<string, Set<string>>} categoryId → written filenames */
const writtenByCat = new Map();
let errors = 0;

for (const [tag, meta] of byTag) {
  if (!meta.rel) {
    console.warn(`skip ${tag}: no source file`);
    errors++;
    continue;
  }

  const abs = join(root, PKG, meta.rel);
  const source = readFileSync(abs, 'utf8');
  const doc = parseVkComponentDocs(source);
  if (!doc) {
    console.warn(`skip ${tag}: missing @vk-component block (add it to the component source)`);
    errors++;
    continue;
  }

  const category = doc.category || meta.category;
  const catDir = join(catRoot, category);
  mkdirSync(catDir, { recursive: true });

  const mdName = `${tag}.md`;
  const md = renderComponentSkillMd(tag, doc, {
    category,
    path: `${PKG}/${meta.rel}`,
    where: formatWhere(tag),
  });

  writeFileSync(join(catDir, mdName), md);
  if (!writtenByCat.has(category)) writtenByCat.set(category, new Set());
  writtenByCat.get(category).add(mdName);
}

for (const cat of DOC_CATEGORIES_META) {
  const catDir = join(catRoot, cat.id);
  mkdirSync(catDir, { recursive: true });

  const written = writtenByCat.get(cat.id) || new Set();
  const files = cat.tags
    .map((tag) => `${tag}.md`)
    .filter((f) => written.has(f));

  const lines = [
    `# ${cat.label}`,
    '',
    cat.description,
    '',
    `\`${PKG}/${cat.id}/\` · docs: https://clown.slopkit.dev/docs/${cat.id}/`,
    '',
    ...files.map((f) => `- ${f}`),
    '',
  ];

  writeFileSync(join(catDir, `${cat.id}.md`), lines.join('\n'));
  console.log(`wrote categories/${cat.id}/${cat.id}.md (${files.length} components)`);

  for (const f of readdirSync(catDir)) {
    if (!f.endsWith('.md')) continue;
    const keep = f === `${cat.id}.md` || written.has(f);
    if (!keep) {
      unlinkSync(join(catDir, f));
      console.log(`removed stale categories/${cat.id}/${f}`);
    }
  }
}

// Remove flat category files from previous layout
for (const f of readdirSync(catRoot)) {
  const p = join(catRoot, f);
  if (f.endsWith('.md')) {
    unlinkSync(p);
    console.log(`removed stale categories/${f}`);
  }
}

if (existsSync(legacyCompDir)) {
  rmSync(legacyCompDir, { recursive: true, force: true });
  console.log('removed legacy components/');
}

const total = [...writtenByCat.values()].reduce((n, s) => n + s.size, 0);
console.log(`component files → categories/{{category}}/ (${total} written${errors ? `, ${errors} errors` : ''})`);
