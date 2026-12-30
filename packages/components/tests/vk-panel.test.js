import { afterEach, describe, expect, it } from 'vitest';
import '../data-display/vk-panel.js';

async function mount(html) {
  document.body.innerHTML = html;
  await new Promise((resolve) => setTimeout(resolve));
  const root = document.body.firstElementChild.shadowRoot;
  const slot = root.querySelector('slot[name="label"]');
  return {
    header: root.querySelector('.header'),
    label: root.querySelector('.label'),
    /** What the label shows: the slotted nodes, or the slot's own text. */
    text: () => (slot?.isConnected
      ? slot.assignedNodes({ flatten: true }).map((n) => n.textContent).join('')
      : root.querySelector('.label').textContent),
  };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('vk-panel label', () => {
  it('shows a slotted label, with and without the attribute', async () => {
    for (const attr of ['', ' label="Attribute"']) {
      const panel = await mount(`<vk-panel${attr}><span slot="label">Code</span></vk-panel>`);
      expect(panel.text()).toBe('Code');
      expect(panel.header.hidden).toBe(false);
      expect(panel.label.hidden).toBe(false);
    }
  });

  it('shows the attribute, follows it, and shows a label slotted later', async () => {
    const panel = await mount('<vk-panel label="Attribute"></vk-panel>');
    const el = document.querySelector('vk-panel');
    expect(panel.text()).toBe('Attribute');
    el.label = 'Changed';
    expect(panel.text()).toBe('Changed');
    el.insertAdjacentHTML('beforeend', '<b slot="label">Code</b>');
    expect(panel.text()).toBe('Code');
  });

  it('hides the header without a label or actions, and the label next to actions alone', async () => {
    const empty = await mount('<vk-panel></vk-panel>');
    expect(empty.header.hidden).toBe(true);
    const actions = await mount('<vk-panel><button slot="actions">Copy</button></vk-panel>');
    expect(actions.header.hidden).toBe(false);
    expect(actions.label.hidden).toBe(true);
  });
});
