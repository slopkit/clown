// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const coreDir = join(dirname(fileURLToPath(import.meta.url)), '../core');

describe('theme modules in a plain Node process', () => {
  it('imports each new module and the entry with no DOM', () => {
    const script = `
      const modules = ['vk-theme-config.js', 'vk-theme-color.js', 'vk-theme-presets.js', 'vk-theme-editor.js'];
      for (const name of modules) {
        if (typeof window !== 'undefined' || typeof document !== 'undefined') throw new Error('DOM present');
        const mod = await import(new URL(name, ${JSON.stringify(`file://${coreDir}/`)}).href);
        if (name === 'vk-theme-editor.js' && Object.keys(mod).length !== 45) throw new Error('bad export count');
      }
      const presets = await import(new URL('vk-theme-presets.js', ${JSON.stringify(`file://${coreDir}/`)}).href);
      const entry = await import(new URL('vk-theme-editor.js', ${JSON.stringify(`file://${coreDir}/`)}).href);
      const { THEME_PRESETS, exportThemeCss } = entry;
      if (THEME_PRESETS.length !== 29) throw new Error('bad preset count');
      if (!exportThemeCss(THEME_PRESETS[0].theme, THEME_PRESETS[0].name).includes(':root {')) throw new Error('bad css');
      console.log(JSON.stringify({ count: THEME_PRESETS.length, presets: presets.THEME_PRESETS.length }));
    `;
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      encoding: 'utf8',
    });
    expect(JSON.parse(out.trim())).toEqual({ count: 29, presets: 29 });
  });

  it('keeps the pure modules free of entry, DOM, and storage references', () => {
    for (const name of ['vk-theme-config.js', 'vk-theme-color.js', 'vk-theme-presets.js']) {
      const source = readFileSync(join(coreDir, name), 'utf8');
      expect(source, name).not.toMatch(/vk-theme-editor\.js/);
      expect(source, name).not.toMatch(/\b(document|window|localStorage)\b/);
    }
  });
});
