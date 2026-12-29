import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../forms/vk-copy.js';

let el;
let written;
const $ = (s) => el.shadowRoot.querySelector(s);
const press = async () => { $('button').click(); await Promise.resolve(); await Promise.resolve(); };

beforeEach(() => {
  written = vi.fn(async () => {});
  vi.stubGlobal('navigator', { clipboard: { writeText: written } });
  document.body.innerHTML = '<vk-copy block text="pile runner --join <code>" label="Copy the command"></vk-copy>';
  el = document.querySelector('vk-copy');
});
afterEach(() => vi.unstubAllGlobals());

describe('vk-copy block', () => {
  it('shows the text as it is, and copies it', async () => {
    expect($('pre').textContent).toBe('pile runner --join <code>');
    await press();
    expect(written).toHaveBeenCalledWith('pile runner --join <code>');
    expect($('.said').textContent).toBe('Copied!');
  });
  it('selects the text and says so when the browser refuses', async () => {
    written.mockRejectedValue(new Error('no'));
    const refused = vi.fn();
    el.addEventListener('vk-copy-error', refused);
    await press();
    expect(refused).toHaveBeenCalledOnce();
    expect($('.said').textContent).toContain('selected');
    expect($('.said').classList.contains('sr-only')).toBe(false);
  });
});
