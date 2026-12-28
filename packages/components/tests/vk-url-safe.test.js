import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import '../typography/vk-citation.js';
import '../typography/vk-link.js';
import '../typography/vk-markdown.js';

const root = join(import.meta.dirname, '..');

function mount(tag, attrs) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  document.body.append(el);
  return el;
}
const anchor = (el) => el.shadowRoot.querySelector('a');

afterEach(() => document.body.replaceChildren());

describe.each([
  ['plain', 'javascript:alert(1)'],
  ['mixed case', 'JaVaScRiPt:alert(1)'],
  ['embedded tab', 'java\tscript:alert(1)'],
  ['embedded newline', 'java\nscript:alert(1)'],
  ['leading control character', '\u0001javascript:alert(1)'],
  ['HTML entity', 'javascript&#58;alert(1)'],
  ['data URL', 'data:text/html,<script>alert(1)</script>'],
])('unsafe link, %s', (_name, href) => {
  it('vk-link keeps the label and drops the anchor', () => {
    const el = mount('vk-link', { href });
    expect(anchor(el)).toBeNull();
    expect(el.shadowRoot.querySelector('span[part="link"] slot')).not.toBeNull();
    expect(el.hasAttribute('data-vk-blocked')).toBe(true);
  });

  it('vk-citation shows the title as text', () => {
    const el = mount('vk-citation', { title: 'Paper', url: href });
    expect(anchor(el)).toBeNull();
    expect(el.shadowRoot.querySelector('.title').textContent).toBe('Paper');
  });

  it('vk-markdown keeps the label and never links to the scheme', () => {
    const el = mount('vk-markdown', { content: `See [label](${href}) here` });
    // Markdown escapes `&`, so an entity stays literal text in a relative URL.
    if (href.includes('&#')) expect(anchor(el).protocol).toBe('http:');
    else expect(anchor(el)).toBeNull();
    expect(el.shadowRoot.querySelector('.content').textContent).toContain('label');
  });
});

it.each(['https://example.com/a?b=1', 'mailto:a@b.co', '/docs/', '../up', '#part'])('keeps the safe link %s', (href) => {
  expect(anchor(mount('vk-link', { href })).getAttribute('href')).toBe(href);
  expect(anchor(mount('vk-citation', { title: 'Paper', url: href })).getAttribute('href')).toBe(href);
  expect(anchor(mount('vk-markdown', { content: `[label](${href})` })).getAttribute('href')).toBe(href);
});

it('ships DOMPurify 3.4.16 exactly as published on npm (dist/purify.es.mjs)', () => {
  const file = readFileSync(join(root, 'vendor/dompurify/purify.es.js'));
  expect(createHash('sha256').update(file).digest('hex'))
    .toBe('c44274a7959cfdd4da871fa78a5d5fbbef55db68d118c5c0833bc4b5cf9633ad');
});

it('has no static import from another host', () => {
  const remote = /^\s*(?:import|export)\b[^;'"(]*['"](?:https?:)?\/\/[^'"]+['"]/m;
  const files = readdirSync(root, { recursive: true })
    .filter((f) => f.endsWith('.js') && !/^(?:node_modules|tests|docs)\//.test(f));
  expect(files).toContain('core/vk-url-safe.js');
  expect(files.filter((f) => remote.test(readFileSync(join(root, f), 'utf8')))).toEqual([]);
});
