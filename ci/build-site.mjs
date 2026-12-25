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
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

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

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });

cpSync(src, dest, { recursive: true, filter: shouldCopy });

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
