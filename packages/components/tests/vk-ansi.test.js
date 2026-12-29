import { describe, expect, it } from 'vitest';
import { AnsiReader } from '../core/vk-ansi.js';

const read = (...pieces) => {
  const r = new AnsiReader();
  for (const p of pieces) r.push(p);
  return r;
};
const words = (r) => r.lines.map((l) => l.map((s) => s.text).join(''));

describe('AnsiReader', () => {
  it('reads colours, also when a piece ends inside one', () => {
    const r = read('plain \x1b[3', '1;1mred', '\x1b[0m after');
    expect(r.lines).toEqual([[
      { text: 'plain ', color: '', bold: false }, { text: 'red', color: 'red', bold: true }, { text: ' after', color: '', bold: false },
    ]]);
  });
  it('reads letters that are cut in two', () => {
    const bytes = new TextEncoder().encode('zażółć');
    const r = read(bytes.slice(0, 3), bytes.slice(3, 4), bytes.slice(4));
    expect(words(r)).toEqual(['zażółć']);
  });
  it('writes over a line after a lone \\r, and not before something comes', () => {
    expect(words(read('10%\r', '50%\r100%', '\r\n', 'done'))).toEqual(['100%', 'done']);
  });
  it('drops what is no colour: moving about, titles, other control characters', () => {
    expect(words(read('\x1b[2K\x1b[1A\x1b]0;title\x07one\x00\x08 two', '\x1b]0;half a ti', 'tle\x1b\\!'))).toEqual(['one two!']);
  });
  it('does not take the numbers of a mixed colour for colours', () => {
    expect(read('\x1b[38;2;31;32;33mx\x1b[38;5;2my\x1b[48;5;31mz').lines[0].map((s) => s.color)).toEqual(['', 'green']);
  });
  it('drops old lines, and says how many', () => {
    const r = new AnsiReader(10);
    for (let i = 0; i < 30; i++) r.push(`line ${i}\n`);
    expect(r.lines.length).toBeLessThanOrEqual(12);
    expect(words(r).at(-2)).toBe('line 29');
    expect(r.dropped + r.lines.length).toBe(31);
  });
});
