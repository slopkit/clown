#!/usr/bin/env node
/**
 * Assemble the static site artifact from packages/components/.
 * Output: public/ (served at ui.slopkit.dev via SlopKit Push)
 */
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'packages/components');
const dest = join(root, 'public');

const EXCLUDE_PREFIXES = [
  'docs/build-docs-data.mjs',
  'core/docs-catalog-builder.js',
  'core/parse-component-docs.js',
  'scripts/',
];

function shouldCopy(srcPath) {
  const rel = srcPath.slice(src.length + 1).replace(/\\/g, '/');
  if (!rel) return true;
  if (rel === 'package.json' || rel === 'package-lock.json') return false;
  return !EXCLUDE_PREFIXES.some((p) => rel === p || rel.startsWith(p));
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });

cpSync(src, dest, { recursive: true, filter: shouldCopy });

console.log(`Site artifact → ${dest}`);
