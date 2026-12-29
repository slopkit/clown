#!/usr/bin/env node
/**
 * Check npm/ (ci/build-npm.mjs) the way a project that installs it uses it:
 *
 *   - every component resolves through the package's exports and bundles alone,
 *     without the theme editor or a whole category, within a size limit;
 *   - it brings every element it renders, so it works with no other import;
 *   - slopkit-ui.css styles no tag that the per-component stylesheets miss;
 *   - the types compile in a strict project.
 *
 * Needs `npm ci` in packages/chat, which brings Rolldown (through Vite) and tsc.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = join(root, 'npm');
const chatRequire = createRequire(join(root, 'packages/chat/package.json'));
const viteRequire = createRequire(chatRequire.resolve('vite'));
const { rolldown } = await import(pathToFileURL(viteRequire.resolve('rolldown')).href);

/** Minified and gzipped, in bytes, for one component with everything it imports. */
const LIMIT = 11_000;
const LARGER = {
  // DOMPurify, about 9 KB, checks every link and every piece of rendered markup.
  'vk-citation': 13_000,
  'vk-link': 13_000,
  'vk-markdown': 14_000,
  'vk-markdown-editor': 29_000,
  // One element made of several others.
  'vk-comment-form': 14_000,
  'vk-dock': 15_500,
  'vk-subscribe': 13_500,
  // Every logo, chosen by attribute.
  'vk-system-logo': 16_500,
};
const CSS_LIMIT = 4_500; // tokens.css and one component's stylesheet

const TAG = /(?<![\w.-])vk-[a-z][a-z-]*/g;
const problems = [];
const gzip = (text) => gzipSync(text).length;
const read = (rel) => readFileSync(join(pkg, rel), 'utf8');
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const components = globSync('*/vk-*.js', { cwd: pkg })
  .filter((file) => new RegExp(`static tag = '${basename(file, '.js')}'`).test(read(file)))
  .sort();

const app = mkdtempSync(join(tmpdir(), 'slopkit-ui-'));
try {
  mkdirSync(join(app, 'node_modules/@slopkit'), { recursive: true });
  symlinkSync(pkg, join(app, 'node_modules/@slopkit/ui'));

  const sizes = [];
  for (const file of components) {
    const tag = basename(file, '.js');
    const entry = join(app, `${tag}.js`);
    writeFileSync(entry, `import '@slopkit/ui/${file}';\n`);
    const build = await rolldown({ input: entry, onLog: (level, log) => { if (level === 'warn') problems.push(`${tag}: ${log.message}`); } });
    const { output } = await build.generate({ format: 'es', minify: true });
    await build.close();

    const modules = output.flatMap((chunk) => chunk.moduleIds ?? []).filter((id) => id !== entry).map((id) => relative(pkg, id));
    const unwanted = modules.filter((id) => /^[^/]+\.js$|\/vk-all\.js$|^core\/vk-theme/.test(id));
    if (unwanted.length) problems.push(`${tag}: pulls in ${unwanted.join(', ')}`);

    const sources = modules.map((id) => withoutComments(read(id)));
    const defined = new Set(sources.flatMap((code) => [...code.matchAll(/static tag = '([^']+)'/g)].map((m) => m[1])));
    const rendered = new Set(sources.flatMap((code) => [...code.matchAll(/<(vk-[a-z-]+)|createElement\('(vk-[a-z-]+)'/g)].map((m) => m[1] ?? m[2])));
    const missing = [...rendered].filter((name) => !defined.has(name));
    if (missing.length) problems.push(`${tag}: renders ${missing.map((m) => `<${m}>`).join(', ')} without importing it`);

    const js = output.reduce((sum, chunk) => sum + gzip(chunk.code ?? ''), 0);
    const css = gzip(read('tokens.css') + read(file.replace(/\.js$/, '.css')));
    sizes.push({ tag, js, css });
    const limit = LARGER[tag] ?? LIMIT;
    if (js > limit) problems.push(`${tag}: ${js} bytes gzipped, over its limit of ${limit}`);
    if (css > CSS_LIMIT) problems.push(`${tag}: ${css} bytes of gzipped CSS, over the limit of ${CSS_LIMIT}`);
  }

  const known = new Set(components.map((file) => basename(file, '.js')));
  for (const tag of Object.keys(LARGER)) if (!known.has(tag)) problems.push(`LARGER lists ${tag}, which does not exist`);
  const styled = new Set(read('slopkit-ui.css').replace(/\/\*[\s\S]*?\*\//g, '').match(TAG));
  styled.delete('vk-site-header'); // the docs site's header, not in the package
  for (const tag of styled) if (!known.has(tag)) problems.push(`slopkit-ui.css styles <${tag}>, which no module defines`);

  for (const sheet of ['fonts.css', ...globSync('fonts/*.css', { cwd: pkg })]) {
    const urls = [...read(sheet).matchAll(/url\('([^']+)'\)/g)].map((m) => join(dirname(sheet), m[1]));
    if (!urls.length) problems.push(`${sheet}: names no font`);
    for (const url of urls) if (!existsSync(join(pkg, url))) problems.push(`${sheet}: ${url} does not exist`);
  }

  for (const file of ['README.md', 'LICENSE', 'fonts.css', 'fonts/jetbrains-mono.css', 'vendor/dompurify/LICENSE']) {
    if (!existsSync(join(pkg, file))) problems.push(`missing: ${file}`);
  }

  writeFileSync(join(app, 'use.ts'), [
    ...components.map((file) => `import '@slopkit/ui/${file}';`),
    "import { setTheme } from '@slopkit/ui/core/vk-theme.js';",
    "setTheme('dark');",
    "const button = document.querySelector('vk-button');",
    'if (button) button.loading = true;',
    '// @ts-expect-error a typo must not pass as any',
    'button?.laoding;',
    '',
  ].join('\n'));
  writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      strict: true, noEmit: true, skipLibCheck: false, module: 'esnext', moduleResolution: 'bundler',
      target: 'esnext', lib: ['esnext', 'dom', 'dom.iterable'], types: [],
    },
    files: ['use.ts'],
  }));
  const tsc = spawnSync(join(root, 'packages/chat/node_modules/.bin/tsc'), ['-p', app], { encoding: 'utf8' });
  if (tsc.error) throw tsc.error;
  if (tsc.status) problems.push(`types:\n${tsc.stdout}`);

  const kb = (bytes) => `${(bytes / 1000).toFixed(1)} kB`.padStart(8);
  sizes.sort((a, b) => b.js - a.js);
  console.log('gzipped: component with everything it imports, and its CSS with tokens.css');
  for (const { tag, js, css } of sizes) console.log(`  ${tag.padEnd(22)}${kb(js)}${kb(css)}`);
  console.log(`median ${kb(sizes[sizes.length >> 1].js).trim()}, slopkit-ui.css ${kb(gzip(read('slopkit-ui.css'))).trim()}`);
} finally {
  rmSync(app, { recursive: true, force: true });
}

if (problems.length) {
  console.error(`\nnpm package: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`npm package OK: ${components.length} components`);
