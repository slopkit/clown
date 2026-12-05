#!/usr/bin/env node
/**
 * Run all auto-generation from @vk-component doc blocks in source.
 *
 *   node rebuild.js
 *
 * Steps:
 *   1. component sidecars — *.shell.js / *.styles.js from optional sidecar files
 *   2. theme stylesheets — themes/{preset}.css from THEME_PRESETS
 *   3. docs-data.js  — interactive docs API catalog
 *   4. agent skills  — .cursor/skills/slopkit-ui/categories/…/*.md
 *
 * Future (Phase 3): static per-component HTML pages — see
 * packages/components/docs/static-pages.md. Planned hook:
 *   node rebuild.js --static-docs  →  build-static-docs.mjs
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

/** @type {{ name: string, script: string }[]} */
const STEPS = [
  { name: 'component sidecars', script: 'packages/components/build-component-sidecars.mjs' },
  { name: 'theme stylesheets', script: 'packages/components/build-themes.mjs' },
  { name: 'docs (docs-data.js)', script: 'packages/components/docs/build-docs-data.mjs' },
  { name: 'agent skills', script: '.cursor/skills/slopkit-ui/scripts/sync-skills.mjs' },
];

console.log('rebuild.js — regenerating derived artifacts\n');

for (const step of STEPS) {
  const path = join(root, step.script);
  console.log(`▶ ${step.name}`);
  console.log(`  node ${step.script}\n`);

  const result = spawnSync(process.execPath, [path], {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
  });

  if (result.status !== 0) {
    console.error(`\n✗ ${step.name} failed (exit ${result.status ?? 1})`);
    process.exit(result.status ?? 1);
  }
}

console.log('\n✓ rebuild complete');
