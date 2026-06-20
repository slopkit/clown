#!/usr/bin/env node
/**
 * Run all auto-generation from @vk-component doc blocks in source.
 *
 *   node rebuild.js
 *
 * Steps:
 *   1. docs-data.js  — interactive docs API catalog
 *   2. agent skills  — .cursor/skills/viber-kit/categories/…/*.md
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

/** @type {{ name: string, script: string }[]} */
const STEPS = [
  { name: 'docs (docs-data.js)', script: 'packages/components/docs/build-docs-data.mjs' },
  { name: 'agent skills', script: '.cursor/skills/viber-kit/scripts/sync-skills.mjs' },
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
