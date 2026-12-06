/**
 * The component catalog, read at build time from the library package.
 * `node rebuild.js` regenerates docs-data.js from the `@vk-component` doc
 * blocks in source and the demos in docs-demos.js.
 */
import { DOC_CATEGORIES } from '../../../../packages/components/docs/docs-data.js';
import { DOC_CATEGORIES_META } from '../../../../packages/components/docs/docs-categories.js';

export interface DocAttr {
  name: string;
  type?: string;
  default?: string;
  description?: string;
  values?: string[];
}

export interface DemoSection {
  label: string;
  html?: string;
  iframe?: string;
  example?: string;
}

export interface DocComponent {
  id: string;
  tag: string;
  title: string;
  description: string;
  modulePath?: string;
  moduleDir?: string;
  attributes?: DocAttr[];
  events?: { name: string; detail?: string }[];
  slots?: { name: string; description?: string }[];
  example: string;
  demo?: string;
  init?: string;
  iframeDemo?: string;
  links?: { label: string; href: string }[];
  variantDemos?: DemoSection[];
}

export interface DocCategory {
  id: string;
  label: string;
  description: string;
  components: DocComponent[];
}

export const categories = DOC_CATEGORIES as DocCategory[];

export const componentCount = categories.reduce((n, c) => n + c.components.length, 0);

/** Bundled theme stylesheets, `themes/<name>.css`. */
export const themeCount = Object.keys(import.meta.glob('../../../../packages/components/themes/*.css')).length;

/** slopkit/ui origin, the same rule the brand layout uses for its stylesheet and importmap. */
import { UI_ORIGIN } from '@slopkit/brand/site';

export { UI_ORIGIN };

export const categoryHref = (cat: DocCategory) => `/docs/${cat.id}/`;
export const componentHref = (cat: DocCategory, comp: DocComponent) => `/docs/${cat.id}/${comp.id}/`;

const tagToCategory: Record<string, string> = Object.fromEntries(
  (DOC_CATEGORIES_META as { id: string; tags: string[] }[]).flatMap((cat) => cat.tags.map((tag) => [tag, cat.id])),
);

/** Library module (path under the ui origin) that defines each documented tag. */
const tagModule: Record<string, string> = Object.fromEntries(
  categories.flatMap((cat) =>
    cat.components.map((comp) => [comp.tag, comp.modulePath || `${comp.moduleDir || cat.id}/${comp.tag}.js`]),
  ),
);

/**
 * Library modules that define the given tags. A tag the catalog does not list
 * (a child element such as a tab panel) falls back to its category barrel.
 */
export function modulesForTags(tags: Iterable<string>): string[] {
  const out = new Set<string>();
  for (const tag of tags) {
    const path = tagModule[tag] ?? (tagToCategory[tag] ? `${tagToCategory[tag]}.js` : undefined);
    if (path) out.add(path);
  }
  return [...out];
}

/** Modules for every `vk-*` tag in some markup. */
export const modulesForHtml = (html: string) => modulesForTags([...html.matchAll(/<(vk-[a-z0-9-]+)\b/g)].map(([, tag]) => tag));

/** Modules a component page loads: the component's own, plus any its demos use. */
export function modulesFor(comp: DocComponent): string[] {
  const html = [comp.example, comp.demo, ...(comp.variantDemos ?? []).map((s) => s.html)].filter(Boolean).join('\n');
  // Demo inits that create elements of their own (demo-inits.ts).
  const created = comp.init === 'chat' ? ['vk-chat-bubble'] : [];
  return [...new Set([...modulesForTags([comp.tag, ...created]), ...modulesForHtml(html)])];
}

/** Shiki themes for <Code>, the pair the brand uses for Markdown code blocks. */
export const codeThemes = { light: 'github-light-high-contrast', dark: 'github-dark' } as const;

/** Demo iframes are library pages under /docs/demos/, served next to slopkit-ui.css. */
export const demoFrameUrl = (src: string) => {
  const url = new URL(src, `${UI_ORIGIN || 'https://same-origin.invalid'}/docs/`);
  return UI_ORIGIN ? url.href : url.pathname + url.search + url.hash;
};

export function demoSections(comp: DocComponent): DemoSection[] {
  if (comp.iframeDemo) return [{ label: '', iframe: comp.iframeDemo, html: comp.example || comp.demo || '' }];
  if (comp.variantDemos?.length) return comp.variantDemos;
  return [{ label: '', html: comp.demo || comp.example || '' }];
}

/** The markup shown under a demo: the section's own example, else its demo HTML, else the component example. */
export function exampleFor(comp: DocComponent, section: DemoSection): string {
  if (section.example) return section.example;
  const html = section.html ?? '';
  if (html && !/^<!--\s*Full-page demo:/i.test(html.trim())) return html;
  return comp.example || comp.demo || '';
}

export function importExample(comp: DocComponent): string {
  const dir = comp.moduleDir || 'forms';
  const path = comp.modulePath || `${dir}/${comp.tag}.js`;
  const label = dir
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return [
    '// All components',
    "import '@slopkit/vk-all.js';",
    '',
    `// ${label} category`,
    `import '@slopkit/${dir}.js';`,
    '',
    '// This component only',
    `import '@slopkit/${path}';`,
  ].join('\n');
}

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function splitAttributes(attrString: string): string[] {
  const attrs: string[] = [];
  const s = attrString.trim();
  let i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i += 1;
    if (i >= s.length) break;
    const nameStart = i;
    while (i < s.length && s[i] !== '=' && !/\s/.test(s[i])) i += 1;
    const name = s.slice(nameStart, i);
    if (i >= s.length || s[i] !== '=') {
      attrs.push(name);
      continue;
    }
    i += 1;
    const quote = s[i];
    if (quote === '"' || quote === "'") {
      i += 1;
      const valStart = i;
      while (i < s.length && s[i] !== quote) i += 1;
      attrs.push(`${name}=${quote}${s.slice(valStart, i)}${quote}`);
      i += 1;
    } else {
      const valStart = i;
      while (i < s.length && !/\s/.test(s[i])) i += 1;
      attrs.push(`${name}=${s.slice(valStart, i)}`);
    }
  }
  return attrs;
}

function readTag(src: string, start: number): { raw: string; end: number } | null {
  let i = start + 1;
  if (src.startsWith('!--', i)) {
    const end = src.indexOf('-->', i);
    if (end === -1) return null;
    return { raw: src.slice(i, end + 2), end: end + 2 };
  }
  while (i < src.length) {
    const ch = src[i];
    if (ch === '>') return { raw: src.slice(start + 1, i), end: i };
    if (ch === '"' || ch === "'") {
      i += 1;
      while (i < src.length && src[i] !== ch) i += 1;
      if (i < src.length) i += 1;
      continue;
    }
    i += 1;
  }
  return null;
}

function formatOpenTag(name: string, attrString: string, selfClosing: boolean, depth: number): string {
  const pad = '  '.repeat(depth);
  const attrPad = '  '.repeat(depth + 1);
  const attrs = attrString ? splitAttributes(attrString) : [];
  const oneLine = `<${name}${attrs.length ? ` ${attrs.join(' ')}` : ''}${selfClosing ? ' />' : '>'}`;
  if (!attrs.length || (attrs.length <= 2 && oneLine.length <= 88)) return `${pad}${oneLine}`;
  return [`${pad}<${name}`, ...attrs.map((a) => `${attrPad}${a}`), `${pad}${selfClosing ? '/>' : '>'}`].join('\n');
}

/** Indent one-line example markup for the code panel. */
export function prettifyExample(html: string): string {
  const src = String(html).trim();
  if (!src.includes('<')) return src;
  const out: string[] = [];
  let depth = 0;
  let i = 0;
  while (i < src.length) {
    if (src[i] !== '<') {
      const next = src.indexOf('<', i);
      const text = (next === -1 ? src.slice(i) : src.slice(i, next)).trim();
      i = next === -1 ? src.length : next;
      if (text) out.push(`${'  '.repeat(depth)}${text}`);
      continue;
    }
    const tag = readTag(src, i);
    if (!tag) break;
    i = tag.end + 1;
    if (tag.raw.startsWith('!')) {
      out.push(`${'  '.repeat(depth)}<!--${tag.raw.slice(3, -2).trim()}-->`);
      continue;
    }
    if (tag.raw.startsWith('/')) {
      depth = Math.max(0, depth - 1);
      out.push(`${'  '.repeat(depth)}</${tag.raw.slice(1).trim()}>`);
      continue;
    }
    const selfClosing = tag.raw.trimEnd().endsWith('/');
    const body = selfClosing ? tag.raw.trimEnd().slice(0, -1).trim() : tag.raw.trim();
    const sp = body.search(/\s/);
    const name = sp === -1 ? body : body.slice(0, sp);
    const attrs = sp === -1 ? '' : body.slice(sp + 1);
    out.push(formatOpenTag(name, attrs, selfClosing, depth));
    if (!selfClosing && !VOID_TAGS.has(name.toLowerCase())) depth += 1;
  }
  return out.join('\n');
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Doc-block descriptions mark code with backticks; render those as <code>. */
export function inlineCode(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}
