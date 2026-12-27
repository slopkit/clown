// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  CONFIG_TOKEN_NAMES,
  CORNER_STYLES,
  DEFAULT_THEME_CONFIG,
  configToRootTokens,
  configTokensToFlags,
  normalizeThemeConfig,
  resolveThemeOverrides,
} from '../core/vk-theme-config.js';

describe('config module in Node', () => {
  it('evaluates without a DOM', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(typeof localStorage).toBe('undefined');
  });

  it('owns the corner styles and frozen defaults', () => {
    expect(CORNER_STYLES).toEqual(['rounded', 'soft', 'sharp']);
    expect(DEFAULT_THEME_CONFIG).toEqual({
      atmosphere: true, grid: true, corners: 'rounded', glass: true,
    });
    expect(Object.isFrozen(DEFAULT_THEME_CONFIG)).toBe(true);
  });

  it('normalises config and maps it to root tokens that round trip', () => {
    expect(normalizeThemeConfig()).toEqual({
      atmosphere: true, grid: true, corners: 'rounded', glass: true,
    });
    expect(normalizeThemeConfig({ lightAtmosphere: false, corners: 'blunt' }))
      .toEqual({ atmosphere: false, grid: true, corners: 'rounded', glass: true });
    for (const corners of CORNER_STYLES) {
      const config = { atmosphere: true, grid: false, corners, glass: false };
      const tokens = configToRootTokens(config);
      expect(Object.keys(tokens).sort()).toEqual([...CONFIG_TOKEN_NAMES].sort());
      expect(configTokensToFlags(tokens)).toEqual(config);
    }
  });

  it('resolves config into light tokens only', () => {
    expect(resolveThemeOverrides({
      light: { '--vk-color-primary': '#123456' },
      dark: { '--vk-color-primary': '#654321' },
      config: { corners: 'sharp' },
    })).toEqual({
      light: {
        '--vk-color-primary': '#123456',
        '--vk-theme-atmosphere': '1',
        '--vk-theme-grid': '1',
        '--vk-theme-glass': '1',
        '--vk-radius-xs': '0',
        '--vk-radius-sm': '0',
        '--vk-radius-md': '0',
        '--vk-radius-lg': '0',
        '--vk-radius-xl': '0',
        '--vk-radius-2xl': '0',
      },
      dark: { '--vk-color-primary': '#654321' },
      config: { atmosphere: true, grid: true, corners: 'sharp', glass: true },
    });
  });
});
