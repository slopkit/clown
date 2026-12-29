#!/usr/bin/env node
/**
 * Assemble the static site artifact (public/, served at ui.slopkit.dev and
 * clown.slopkit.dev) from three builds:
 *
 *   packages/components/  the library, at the paths other sites import
 *                         (/slopkit-ui.css, /themes/*.css, /fonts/*, /core/*.js, …)
 *   packages/chat/dist/   the chat package, under /chat/
 *   apps/docs/dist/       the Astro docs site: every HTML page, plus /_astro/,
 *                         /favicon.svg, /og-image.png, /llms.txt, …
 *
 * The library and chat go in first. A docs file may not replace any of them:
 * library URLs are a public API, so a collision fails the build.
 *
 * Only here, vk-all.js becomes a bundle (see bundleKit); the repository, the npm
 * package and the Topcoat crate keep the source modules.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'packages/components');
const dest = join(root, 'public');
const docsDist = join(root, 'apps/docs/dist');

const EXCLUDE_PREFIXES = [
  // Build inputs for the docs app and the skills, not served.
  'docs/build-docs-data.mjs',
  'docs/docs-',
  'core/docs-catalog-builder.js',
  'core/parse-component-docs.js',
  'scripts/',
  'tests',
  'vitest.config.js',
  'node_modules',
  'README.md', // the npm package's
];

function shouldCopy(srcPath) {
  const rel = srcPath.slice(src.length + 1).replace(/\\/g, '/');
  if (!rel) return true;
  if (rel === 'package.json' || rel === 'package-lock.json') return false;
  return !EXCLUDE_PREFIXES.some((p) => rel === p || rel.startsWith(p));
}

/** Every file under dir, as paths relative to it. */
function files(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)).replace(/\\/g, '/'));
}

/**
 * Replace public/vk-all.js, which reaches some 180 files, with a bundle of the
 * component files. These modules stay at their own address, where the bundle
 * imports them, so a page that also loads single files shares one instance:
 *
 *   - core/, which holds everything components share;
 *   - modules that read import.meta.url, whose relative URLs would break;
 *   - whatever those import.
 *
 * A component file loaded next to the bundle runs again, but VkBase.define()
 * keeps the first class for a tag, so only one of them is ever used.
 *
 * Every name is fixed, without a hash: a cached vk-all.js only points at library
 * paths, which are a public API, never at a chunk that a deploy removed.
 */
async function bundleKit() {
  // Rolldown is the bundler of Vite, which packages/chat builds with. Used directly:
  // Vite would also rewrite the `new URL(…, import.meta.url)` in vk-theme.js.
  const vite = createRequire(join(root, 'packages/chat/package.json')).resolve('vite');
  const { rolldown } = await import(pathToFileURL(createRequire(vite).resolve('rolldown')).href);
  const entry = join(dest, 'vk-all.js');
  const path = (id) => relative(dest, id).replace(/\\/g, '/');

  const bundle = async (input, output) => {
    const build = await rolldown({ input: entry, ...input });
    const { output: files } = await build.generate({ format: 'es', minify: true, ...output });
    await build.close();
    if (files.length !== 1) throw new Error(`vk-all.js: expected one file, got ${files.map((f) => f.fileName)}`);
    return files[0];
  };

  // First pass: which modules to share, in evaluation order.
  const seen = new Set();
  const shared = new Set();
  const visit = (id, info, inShared) => {
    if (seen.has(id) && (!inShared || shared.has(id))) return;
    seen.add(id);
    const share = inShared || path(id).startsWith('core/') || readFileSync(id, 'utf8').includes('import.meta');
    for (const imported of info(id).importedIds) visit(imported, info, share);
    if (share) shared.add(id);
  };
  const plugin = {
    name: 'shared-modules',
    buildEnd() {
      visit(entry, (id) => this.getModuleInfo(id), false);
    },
  };
  const { exports: names } = await bundle({ plugins: [plugin] });

  // Import all of them from the entry, so none waits until another one has loaded.
  const { code, exports } = await bundle(
    { external: (id, importer) => shared.has(importer ? join(dirname(importer), id) : id) },
    { banner: [...shared].map((id) => `import"./${path(id)}";`).join('') },
  );
  if (String([...exports].sort()) !== String([...names].sort())) throw new Error('vk-all.js: the bundle lost exports');

  writeFileSync(entry, code);
  console.log(`vk-all.js → a bundle of ${seen.size - shared.size} modules that imports ${shared.size} shared ones`);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });

cpSync(src, dest, { recursive: true, filter: shouldCopy });
await bundleKit();

const chatDist = join(root, 'packages/chat/dist');
const chatDemo = join(root, 'packages/chat/demo/index.html');

if (existsSync(chatDist)) {
  cpSync(chatDist, join(dest, 'chat'), { recursive: true });
  console.log('Chat artifact → public/chat');

  if (existsSync(chatDemo)) {
    cpSync(chatDemo, join(dest, 'chat', 'index.html'));
    console.log('Chat demo → public/chat/index.html');
  } else {
    console.warn('Chat demo missing — skipping public/chat/index.html');
  }
} else {
  console.error('Chat artifact missing — build packages/chat first');
  process.exitCode = 1;
}

if (existsSync(docsDist)) {
  const docs = files(docsDist);
  const taken = docs.filter((rel) => existsSync(join(dest, rel)));
  if (taken.length) {
    console.error('Docs files would replace library files:');
    for (const rel of taken) console.error(`  /${rel}`);
    process.exit(1);
  }
  cpSync(docsDist, dest, { recursive: true });
  console.log(`Docs site → public (${docs.length} files)`);
} else {
  console.error('Docs site missing — build apps/docs first (cd apps/docs && bun run build)');
  process.exitCode = 1;
}

console.log(`Site artifact → ${dest}`);
