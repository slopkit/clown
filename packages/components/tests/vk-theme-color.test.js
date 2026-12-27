// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  clamp,
  contrastRatio,
  hexToHsl,
  hexToRgb,
  hslToHex,
  mixHex,
  normalizeColor,
  rgbaFromHsl,
  rgbToHex,
} from '../core/vk-theme-color.js';

describe('colour module in Node', () => {
  it('evaluates without a DOM', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(typeof localStorage).toBe('undefined');
  });

  it('converts hex, rgb and hsl', () => {
    expect(hexToRgb('#0a0d14')).toEqual({ r: 10, g: 13, b: 20 });
    expect(hexToRgb('f00')).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb('# gg')).toBeNull();
    expect(rgbToHex(10, 13, 20)).toBe('#0a0d14');
    expect(rgbToHex(300, -4, 127.6)).toBe('#ff0080');
    expect(hexToHsl('#0a0d14')).toEqual({
      h: expect.closeTo(222, 6),
      s: expect.closeTo(33.33333333333333, 6),
      l: expect.closeTo(5.882352941176471, 6),
    });
    expect(hexToHsl('nope')).toEqual({ h: 0, s: 0, l: 50 });
    expect(hslToHex(222, 33.33333333333333, 5.882352941176471)).toBe('#0a0d14');
    expect(hslToHex(360, 100, 50)).toBe('#ff0000');
    expect(hslToHex(-120, 100, 50)).toBe('#0000ff');
  });

  it('clamps, mixes and converts to rgba', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mixHex('#123456', '#ffffff', 2)).toBe('#ffffff');
    expect(mixHex('nope', '#ffffff', 0.5)).toBe('nope');
    expect(rgbaFromHsl(0, 100, 50, 0.5)).toBe('rgba(255, 0, 0, 0.5)');
  });

  it('normalises colour strings and computes contrast', () => {
    expect(normalizeColor('')).toBe('#000000');
    expect(normalizeColor('#abc')).toBe('#aabbcc');
    expect(normalizeColor('rgb(10, 13, 20)')).toBe('#0a0d14');
    expect(normalizeColor('rgba(10, 13, 20, 0.5)')).toBe('#0a0d14');
    expect(normalizeColor('var(--x)')).toBe('var(--x)');
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
  });
});
