import { describe, expect, it } from 'vitest';
import { faceHue, whoHtml } from '../core/vk-face.js';
import '../media/vk-avatar.js';

describe('generated face', () => {
  it('is the same for the same seed, whichever app draws it', () => {
    // Apps already show these: another number would give every agent a new face.
    expect([faceHue('developer'), faceHue('reviewer'), faceHue('')]).toEqual([334, 59, 0]);
    document.body.innerHTML = '<vk-avatar face="developer" alt="Developer" initials="D"></vk-avatar>';
    const root = document.querySelector('vk-avatar').shadowRoot;
    expect(root.querySelector('.face circle').getAttribute('fill')).toBe(`hsl(${faceHue('developer')} 42% 42%)`);
    expect(root.querySelector('.fallback')).toBe(null);
  });
  it('gives way to an image', () => {
    document.body.innerHTML = '<vk-avatar face="developer" src="/a.png"></vk-avatar>';
    expect(document.querySelector('vk-avatar').shadowRoot.querySelector('.face')).toBe(null);
  });
  it('gives way to a picture wherever somebody is named, square for an agent and round for a person', () => {
    const drawn = (who) => { document.body.innerHTML = whoHtml(who, 18); return document.body.firstElementChild; };
    const agent = drawn({ name: 'B "q"', face: 'builder', picture: '/a?x=1&y="2"' });
    expect([agent.tagName, agent.getAttribute('src'), agent.alt, agent.style.borderRadius]).toEqual(['IMG', '/a?x=1&y="2"', 'B "q"', '']);
    expect(drawn({ name: 'Mia', picture: '/m' }).style.borderRadius).toBe('50%');
    expect(drawn({ name: 'Mia' }).querySelector('text').textContent).toBe('M');
  });
});
