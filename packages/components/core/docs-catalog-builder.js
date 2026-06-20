import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseVkComponentDocs } from './parse-component-docs.js';

/** @param {string} tag */
export function tagToId(tag) {
  return tag.replace(/^vk-/, '');
}

/** @param {string} tag */
export function tagToTitle(tag) {
  return tagToId(tag)
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * @param {string} tag
 * @param {import('./parse-component-docs.js').VkComponentDocs} doc
 */
export function docBlockToComponent(tag, doc) {
  return {
    id: tagToId(tag),
    tag,
    title: tagToTitle(tag),
    description: doc.description,
    attributes: doc.attrs.map((a) => ({
      name: a.name,
      type: a.type,
      ...(a.default ? { default: a.default } : {}),
      ...(a.values.length ? { values: a.values } : {}),
      ...(a.description ? { description: a.description } : {}),
    })),
    events: doc.events.map((e) => ({
      name: e.name,
      ...(e.description ? { detail: e.description } : {}),
    })),
    slots: doc.slots.map((s) => ({
      name: s.name === 'default' ? '(default)' : s.name,
      ...(s.description ? { description: s.description } : {}),
    })),
    example: doc.example || `<${tag}></${tag}>`,
  };
}

/**
 * @param {string} pkgRoot absolute path to packages/components
 * @returns {Map<string, string>} tag → categoryDir/file.js
 */
export function scanComponentFiles(pkgRoot) {
  /** @type {Map<string, string>} */
  const map = new Map();
  for (const dir of readdirSync(pkgRoot)) {
    const base = join(pkgRoot, dir);
    try {
      for (const f of readdirSync(base)) {
        if (f.startsWith('vk-') && f.endsWith('.js') && f !== 'vk-all.js') {
          map.set(f.replace(/\.js$/, ''), `${dir}/${f}`);
        }
      }
    } catch { /* skip non-directories */ }
  }
  return map;
}

/**
 * @param {{ pkgRoot: string, categories: { id: string, label: string, description: string, tags: string[] }[], demos?: Record<string, object> }} opts
 */
export function buildDocCatalog({ pkgRoot, categories, demos = {} }) {
  const tagToPath = scanComponentFiles(pkgRoot);

  return categories.map((cat) => {
    const components = cat.tags.map((tag) => {
      const rel = tagToPath.get(tag);
      if (!rel) throw new Error(`No source file for ${tag}`);
      const source = readFileSync(join(pkgRoot, rel), 'utf8');
      const doc = parseVkComponentDocs(source);
      if (!doc) throw new Error(`Missing @vk-component doc block in ${rel}`);
      if (doc.category && doc.category !== cat.id) {
        console.warn(`warn: ${tag} @category=${doc.category} listed under ${cat.id}`);
      }
      const comp = docBlockToComponent(tag, doc);
      comp.modulePath = rel;
      comp.moduleDir = rel.split('/')[0];
      const extra = demos[comp.id];
      if (extra) Object.assign(comp, extra);
      return comp;
    });

    return {
      id: cat.id,
      label: cat.label,
      description: cat.description,
      components,
    };
  });
}
