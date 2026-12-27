// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  THEME_PRESETS,
  THEME_SWATCH_TOKENS,
  generateRandomTheme,
  getThemePreset,
  getThemeSwatchColors,
  listThemePresets,
  mergeThemeWithBase,
} from '../core/vk-theme-presets.js';
import { CORNER_STYLES } from '../core/vk-theme-config.js';
import { contrastRatio } from '../core/vk-theme-color.js';

describe('presets module in Node', () => {
  it('evaluates without a DOM', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(typeof localStorage).toBe('undefined');
  });

  it('holds 29 presets with unique ids in their established order', () => {
    expect(THEME_PRESETS).toHaveLength(29);
    const ids = THEME_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(29);
    expect(ids.slice(0, 9)).toEqual([
      'indigo', 'ocean', 'forest', 'rose', 'slate', 'amber', 'white', 'pillow', 'community',
    ]);
    expect(ids).toContain('quickpage');
    expect(ids).toContain('stalker');
    expect(listThemePresets()).toBe(THEME_PRESETS);
    expect(getThemePreset('slopkit').name).toBe('SlopKit');
    expect(getThemePreset('missing')).toBeNull();
  });

  it('keeps each preset self-consistent', () => {
    for (const preset of THEME_PRESETS) {
      expect(preset.swatchLight).toBe(preset.theme.light['--vk-color-primary']);
      expect(preset.swatchDark).toBe(preset.theme.dark['--vk-color-primary']);
      expect(Object.keys(preset.theme.config).sort())
        .toEqual(['atmosphere', 'corners', 'glass', 'grid']);
      expect(CORNER_STYLES).toContain(preset.theme.config.corners);
    }
  });

  it('resolves swatch colors and merges overrides onto a base', () => {
    const swatches = getThemeSwatchColors(getThemePreset('community').theme);
    expect(swatches.map((s) => s.token)).toEqual(THEME_SWATCH_TOKENS);
    expect(swatches.every((s) => /^#[0-9a-f]{6}$/i.test(s.color))).toBe(true);
    expect(getThemeSwatchColors({}, 'dark').every((s) => s.color === '#888888')).toBe(true);

    const base = {
      light: { a: '1' },
      dark: { a: '2' },
      config: { corners: 'soft' },
    };
    expect(mergeThemeWithBase(base, { light: { b: '3' }, config: { corners: 'sharp' } }))
      .toEqual({
        light: { a: '1', b: '3' },
        dark: { a: '2' },
        config: { atmosphere: true, grid: true, corners: 'sharp', glass: true },
      });
    expect(mergeThemeWithBase(base, {}).config.corners).toBe('soft');
  });

  it('generates random themes inside the documented ranges', () => {
    for (let i = 0; i < 25; i += 1) {
      const generated = generateRandomTheme();
      expect(CORNER_STYLES).toContain(generated.config.corners);
      expect(generated.light['--vk-color-primary']).toMatch(/^#[0-9a-f]{6}$/);
      expect(generated.dark['--vk-color-primary']).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrastRatio(
        generated.light['--vk-color-text'],
        generated.light['--vk-color-surface'],
      )).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(
        generated.dark['--vk-color-text'],
        generated.dark['--vk-color-surface'],
      )).toBeGreaterThanOrEqual(4.5);
    }
  });
});
