#!/usr/bin/env node
/**
 * Assemble the @slopkit/ui npm package into npm/ from packages/components.
 *
 *   node ci/build-npm.mjs [version]     (default: the version in package.json)
 *
 * Modules keep the paths they have on ui.slopkit.dev, so
 * `@slopkit/forms/vk-button.js` there is `@slopkit/ui/forms/vk-button.js` here.
 * Added for bundlers, which would otherwise pull in styles for every component:
 *
 *   tokens.css               design tokens, light and dark, without fonts
 *   fonts.css                @font-face rules for fonts/
 *   fonts/<family>.css       the same for one family, since a bundler copies every file a rule names
 *   <category>/vk-*.css      the rules of slopkit-ui.css for that one tag
 *   **\/*.d.ts                types, from the JSDoc in source
 *
 * There is no root export on purpose: importing a component defines its
 * element, so no bundler can drop unused ones from an index file. The whole
 * library is `@slopkit/ui/vk-all.js`.
 *
 * Needs `npm ci` in packages/chat, which brings PostCSS (through Vite) and tsc.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'packages/components');
const dest = join(root, 'npm');
const chatRequire = createRequire(join(root, 'packages/chat/package.json'));
const postcss = createRequire(chatRequire.resolve('vite'))('postcss');

/** Build scripts, the docs catalog and the docs site's own header. */
const EXCLUDE = [
  /^(docs|tests|node_modules)(\/|$)/,
  /^core\/(docs-catalog-builder|parse-component-docs|vk-site-chrome)\.js$/,
  /\.mjs$/,
  /\.(shell\.html|styles\.css)$/,
  /^(\.npmignore|package(-lock)?\.json|vitest\.config\.js)$/,
];

const TAG = /(?<![\w.-])vk-[a-z][a-z-]*/g;
const tagsIn = (text) => new Set(text.match(TAG) ?? []);

/**
 * The selectors of `rule` that apply to `tag`. A plain `:where(vk-a, vk-b)` list
 * is cut down to the tag; a selector with several lists describes how tags nest
 * (messages and comments), so it stays whole.
 */
function selectorsFor(rule, tag) {
  return rule.selectors.filter((s) => tagsIn(s).has(tag)).map((s) => {
    const lists = s.match(/:where\(\s*vk-[a-z-]+(?:\s*,\s*vk-[a-z-]+)*\s*\)/g) ?? [];
    return lists.length === 1 && tagsIn(lists[0]).has(tag) ? s.replace(lists[0], `:where(${tag})`) : s;
  });
}

/** Rules of slopkit-ui.css that a split stylesheet has. */
const claimed = new Set();

/** A copy of `container` with only the rules that `pick` maps to selectors. */
function filterCss(container, pick) {
  const copy = container.clone({ nodes: [] });
  for (const node of container.nodes) {
    if (node.type === 'rule') {
      const selectors = pick(node);
      if (!selectors.length) continue;
      claimed.add(node);
      copy.append(node.clone({ selectors }));
    } else if (node.type === 'atrule' && node.name === 'media') {
      const inner = filterCss(node, pick);
      if (inner.nodes.length) copy.append(inner);
    }
  }
  return copy;
}

/** Split slopkit-ui.css. @returns {Map<string, string>} file → css */
function splitStylesheet(tagFiles) {
  const css = postcss.parse(readFileSync(join(src, 'slopkit-ui.css'), 'utf8'));
  css.walkComments((comment) => comment.remove());

  const files = new Map();
  const fonts = css.clone({ nodes: css.nodes.filter((n) => n.name === 'font-face').map((n) => n.clone()) });
  files.set('fonts.css', fonts);
  for (const face of fonts.nodes) {
    const family = face.nodes.find((d) => d.prop === 'font-family').value.replace(/['"]/g, '');
    const file = `fonts/${family.toLowerCase().replaceAll(' ', '-')}.css`;
    if (!files.has(file)) files.set(file, css.clone({ nodes: [] }));
    const own = face.clone();
    own.walkDecls('src', (d) => { d.value = d.value.replaceAll("url('fonts/", "url('"); });
    files.get(file).append(own);
  }
  // The tokens in every colour scheme and motion setting, and html.vk-preload,
  // which core/vk-theme-boot.js sets while the page first renders.
  files.set('tokens.css', filterCss(css, (rule) => rule.selectors.filter((s) => /^(:root|\[data-vk-theme|html\.vk-preload)/.test(s))));

  for (const [tag, file] of tagFiles) {
    files.set(file.replace(/\.js$/, '.css'), filterCss(css, (rule) => [
      ...selectorsFor(rule, tag),
      // The page around a dock moves by a class on <html> or <body>.
      ...(tag === 'vk-dock' ? rule.selectors.filter((s) => s.includes('.vk-dock-push')) : []),
    ]));
  }

  // Every rule must have landed somewhere, apart from what only the whole
  // stylesheet has: the plain .vk-* classes, page transitions, the docs header.
  const left = [];
  css.walkRules((rule) => {
    if (!claimed.has(rule) && !/^(\.vk-(text|heading|btn|card|badge|alert|stack|row|col)(?![a-z])|::view-transition|vk-site-header)/.test(rule.selector)) left.push(rule.selector);
  });
  if (left.length) throw new Error(`slopkit-ui.css rules that no split stylesheet has:\n${left.join('\n')}`);

  return new Map([...files].map(([file, sheet]) => [file, `${sheet.toString().trim()}\n`]));
}

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, {
  recursive: true,
  filter: (path) => {
    const rel = path.slice(src.length + 1);
    return !EXCLUDE.some((re) => re.test(rel));
  },
});
copyFileSync(join(root, 'LICENSE'), join(dest, 'LICENSE'));

/** tag → module, for every file that defines an element. */
const tagFiles = new Map();
for (const file of globSync('*/vk-*.js', { cwd: dest }).sort()) {
  const tag = readFileSync(join(dest, file), 'utf8').match(/^\s*static tag = '([^']+)'/m)?.[1];
  if (tag && basename(file, '.js') === tag) tagFiles.set(tag, file);
}

const header = '/* @slopkit/ui, from slopkit-ui.css. https://clown.slopkit.dev/start/ */\n';
for (const [file, css] of splitStylesheet(tagFiles)) writeFileSync(join(dest, file), header + css);

// Types. The classes are what TypeScript reads from the source; the tag map is
// what makes document.querySelector('vk-button') a VkButton.
const work = mkdtempSync(join(root, 'npm-types-'));
try {
  writeFileSync(join(work, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      allowJs: true, checkJs: false, declaration: true, emitDeclarationOnly: true,
      rootDir: src, outDir: dest, target: 'esnext', module: 'esnext', moduleResolution: 'bundler',
      lib: ['esnext', 'dom', 'dom.iterable'], types: [],
    },
    files: globSync(['*.js', '*/*.js'], { cwd: dest }).map((file) => join(src, file)),
  }));
  const tsc = join(root, 'packages/chat/node_modules/.bin/tsc');
  const { status, error } = spawnSync(tsc, ['-p', work], { stdio: 'inherit' });
  if (error) throw error;
  if (status) process.exit(status);
} finally {
  rmSync(work, { recursive: true, force: true });
}
for (const [tag, file] of tagFiles) {
  const path = join(dest, file.replace(/\.js$/, '.d.ts'));
  const types = readFileSync(path, 'utf8')
    // ECharts and Leaflet load at runtime: a project need not have their types.
    .replace(/import\('(?:echarts|leaflet)'\)\.\w+/g, 'any')
    // FormMembers can only declare `name` as a property, which TypeScript does
    // not let a subclass (vk-combobox) override with an accessor.
    .replace(/get name\(\): \w+;\s*set name\(v: \w+\);/, 'name: string;');
  const name = types.match(/export declare class (\w+)/)?.[1];
  if (!name) throw new Error(`${file}: no exported class for <${tag}>`);
  writeFileSync(path, `${types.trimEnd()}\ndeclare global {\n    interface HTMLElementTagNameMap {\n        '${tag}': ${name};\n    }\n}\n`);
}

const { private: _private, scripts: _scripts, devDependencies: _dev, ...manifest } = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8'));
if (process.argv[2]) manifest.version = process.argv[2];
writeFileSync(join(dest, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);

if (!existsSync(join(dest, 'README.md'))) throw new Error('npm/README.md is missing');
console.log(`${manifest.name}@${manifest.version} → ${dest}: ${tagFiles.size} components`);
