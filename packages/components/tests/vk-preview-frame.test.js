import { describe, expect, it } from 'vitest';
import '../media/vk-preview-frame.js';

let el;
const $ = (s) => el.shadowRoot.querySelector(s);
const mount = (attrs) => { document.body.innerHTML = `<vk-preview-frame ${attrs}></vk-preview-frame>`; el = document.querySelector('vk-preview-frame'); };
const go = (address) => { $('input').value = address; $('form').dispatchEvent(new Event('submit', { cancelable: true })); };

describe('vk-preview-frame', () => {
  it('opens an address in a sandbox that tells the page nothing about this one', () => {
    mount('src="https://preview.example/" label="The shop"');
    expect($('iframe').src).toBe('https://preview.example/');
    expect($('iframe').title).toBe('The shop');
    expect($('iframe').getAttribute('sandbox')).not.toContain('allow-top-navigation');
    expect($('iframe').getAttribute('referrerpolicy')).toBe('no-referrer');
    expect($('a').href).toBe('https://preview.example/');
  });
  // With scripts and its own origin allowed, a page of this site could reach out of the sandbox.
  it.each(['http://localhost/settings', '/settings'])('does not open a page of its own site: %s', (src) => {
    mount(`src="${src}"`);
    expect($('iframe')).toBe(null);
    mount('src="https://preview.example/"');
    go('http://localhost/settings');
    expect($('iframe')).toBe(null);
  });
  it.each(['javascript:alert(1)', 'data:text/html,x', 'file:///etc/passwd', ''])('opens only web addresses, not %s', (src) => {
    mount(`src="${src}"`);
    expect($('iframe')?.src ?? '').not.toMatch(/^(javascript|data|file):/);
    expect($('a').getAttribute('href') ?? '').not.toMatch(/^(javascript|data|file):/);
  });
  it('goes where the reader types, also without the scheme', () => {
    mount('src="https://preview.example/"');
    const seen = [];
    el.addEventListener('vk-navigate', (e) => seen.push(e.detail.url));
    go('preview.example/basket');
    expect($('iframe').src).toBe('https://preview.example/basket');
    expect(seen).toEqual(['https://preview.example/basket']);
  });
  it('changes the width without loading the page again, and loads it again on request', () => {
    mount('src="https://preview.example/"');
    const frame = $('iframe');
    $('[data-size="phone"]').click();
    expect($('iframe')).toBe(frame);
    expect($('.stage').style.getPropertyValue('--_width')).toBe('390px');
    expect($('[data-size="phone"]').getAttribute('aria-pressed')).toBe('true');
    $('[data-reload]').click();
    expect($('iframe')).not.toBe(frame);
  });
});
