#!/usr/bin/env node
/**
 * Check the bundled public/vk-all.js (ci/build-site.mjs) by running it in jsdom:
 * it exports and defines what the source modules do, and a page that also loads
 * single files shares their state and defines no element twice.
 */
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(process.cwd(), 'public');
const load = (rel) => import(pathToFileURL(join(root, rel)).href);

// jsdom comes with packages/chat, like the bundler.
const { JSDOM } = createRequire(join(process.cwd(), 'packages/chat/package.json'))('jsdom');
const { window } = new JSDOM('', { url: 'https://ui.slopkit.dev/' });
window.matchMedia = () => ({ matches: false, addEventListener() {} });
for (const name of ['document', 'HTMLElement', 'customElements', 'getComputedStyle', 'CustomEvent', 'Node']) {
  globalThis[name] = window[name];
}
globalThis.window = window;

/** Every define() call since the last reset. The registry itself throws on a second one for a tag. */
let defined = [];
const define = window.customElements.define.bind(window.customElements);
window.customElements.define = (tag, ...rest) => {
  define(tag, ...rest);
  defined.push(tag);
};

const code = readFileSync(join(root, 'vk-all.js'), 'utf8');
const imports = [...code.matchAll(/\b(?:import|from)\s*["'](\.[^"']+)["']/g)].map((m) => m[1]);
assert.deepEqual(imports.filter((rel) => !existsSync(join(root, rel))), [], 'vk-all.js imports files that are not served');
assert.ok(!imports.includes('./forms.js'), 'vk-all.js is not a bundle: it imports the category files');
assert.ok(!code.includes('import.meta'), 'vk-all.js has a module whose relative URLs start from its own address');

const kit = await load('vk-all.js');
const bundled = defined.sort();

// Single files next to the bundle: the same instances, and nothing left to define.
for (const rel of ['core/vk-base.js', 'core/vk-theme.js', 'core/vk-utils.js', 'core/vk-theme-editor.js']) {
  for (const [name, value] of Object.entries(await load(rel))) {
    if (name in kit) assert.equal(kit[name], value, `${name} from ${rel} is a second instance`);
  }
}
defined = [];
for (const file of globSync('{*,*/vk-*}.js', { cwd: root, exclude: ['chat', 'docs', 'core', '_astro'] })) {
  if (existsSync(join(process.cwd(), 'packages/components', file))) await load(file.split(sep).join('/'));
}
assert.deepEqual(defined, [], 'component files define elements that vk-all.js left out');

(await load('core/vk-theme.js')).setTheme('dark');
assert.equal(kit.getTheme(), 'dark');

// URLs that modules build from their own address. public/ is not the root here, as on a mirror under a path.
const { VkAgentChat } = await load('communication/vk-agent-chat.js');
const fonts = [...document.querySelector('[data-vk-theme-injected]').textContent.matchAll(/url\('([^']+)'\)/g)];
assert.ok(fonts.length > 0, 'no fonts in the injected theme');
for (const url of [VkAgentChat.chatElementsUrl, ...fonts.map((m) => m[1])]) {
  assert.ok(existsSync(fileURLToPath(url)), `not served: ${url}`);
}

const source = await import(pathToFileURL(join(process.cwd(), 'packages/components/vk-all.js')).href);
assert.deepEqual(Object.keys(kit).sort(), Object.keys(source).sort(), 'vk-all.js exports');

console.log(`vk-all.js OK: ${bundled.length} elements, ${Object.keys(kit).length} exports, ${imports.length} imports`);
