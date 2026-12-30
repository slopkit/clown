import { afterEach, expect, it, vi } from 'vitest';
import '../core/vk-site-chrome.js';

// `core/vk-theme.js` asks for the colour scheme while it loads.
vi.hoisted(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
});

afterEach(() => {
  document.body.innerHTML = '';
});

it('vk-site-header marks the link of the current page', () => {
  document.body.innerHTML = '<vk-site-header current="docs" base="/"></vk-site-header>';
  const header = document.querySelector('vk-site-header');
  const current = () => [...header.shadowRoot.querySelectorAll('[aria-current]')]
    .map((a) => [a.dataset.page, a.getAttribute('aria-current')]);
  expect(current()).toEqual([['docs', 'page']]);

  header.setAttribute('current', 'editor');
  expect(current()).toEqual([['editor', 'page']]);
});
