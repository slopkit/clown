#!/usr/bin/env node
/**
 * @deprecated Source @vk-component doc blocks are the source of truth.
 * One-time bootstrap only — edit doc blocks in vk-*.js directly.
 *
 * To regenerate docs after catalog changes, use:
 *   node packages/components/docs/build-docs-data.mjs
 *   node .cursor/skills/slopkit-ui/scripts/sync-skills.mjs
 */
console.error('inject-docblocks.mjs is deprecated.');
console.error('Edit @vk-component blocks in packages/components/**/vk-*.js');
console.error('Then run: node packages/components/docs/build-docs-data.mjs');
process.exit(1);
