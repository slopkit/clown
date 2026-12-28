#!/usr/bin/env node
/**
 * Check the assembled public/ (ci/build-site.mjs): the library paths other
 * SlopKit sites import are there, and so are the docs pages.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'public');
const library = [
  'slopkit-ui.css',
  'vk-all.js',
  'forms.js',
  'forms/vk-button.js',
  'core/vk-theme.js',
  'core/vk-theme-boot.js',
  'core/vk-breakpoints-init.js',
  'core/vk-theme-editor.js',
  'vendor/dompurify/purify.es.js',
  'vendor/dompurify/LICENSE',
  'themes/community.css',
  'themes/pot.css',
  'fonts/schibsted-grotesk-normal-latin.woff2',
  'docs/demos/drawer-sidebar.html',
];
const docs = [
  'index.html',
  '404.html',
  'start/index.html',
  'docs/index.html',
  'docs/themes/index.html',
  'docs/forms/index.html',
  'docs/forms/button/index.html',
  'theme-editor/index.html',
  'theme-editor/preview/index.html',
  'theme-editor.html',
  'favicon.svg',
  'og-image.png',
  'llms.txt',
];

let ok = true;
for (const rel of [...library, ...docs]) {
  if (!existsSync(join(root, rel))) {
    console.error(`missing: ${rel}`);
    ok = false;
  }
}
// The library stylesheet must still be the library's, not a docs asset.
if (existsSync(join(root, 'slopkit-ui.css')) && !readFileSync(join(root, 'slopkit-ui.css'), 'utf8').includes('--vk-css')) {
  console.error('slopkit-ui.css is not the library stylesheet');
  ok = false;
}
if (!ok) process.exit(1);
console.log('site artifact OK');
