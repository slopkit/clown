import { beforeEach, describe, expect, it } from 'vitest';
import '../navigation/vk-menu.js';

describe('vk-menu', () => {
  let menu;
  let picked;

  beforeEach(() => {
    document.body.innerHTML = `
      <vk-menu>
        <button slot="trigger"><span>Actions</span></button>
        <div slot="items"><div class="item">Edit</div><div class="divider"></div></div>
      </vk-menu>
      <vk-menu id="own">Actions</vk-menu>
    `;
    menu = document.querySelector('vk-menu');
    picked = [];
    menu.addEventListener('vk-select', (e) => picked.push(e.detail.text));
  });

  it('opens and closes on a click on a slotted trigger, or on anything in it', () => {
    menu.querySelector('button').click();
    expect(menu.open).toBe(true);
    menu.querySelector('span').click();
    expect(menu.open).toBe(false);
  });

  it('opens on a click on its own trigger', () => {
    const own = document.querySelector('#own');
    own.shadowRoot.querySelector('.trigger').click();
    expect(own.open).toBe(true);
  });

  it('says which item was clicked, and closes', () => {
    menu.open = true;
    menu.querySelector('.divider').click();
    expect(menu.open).toBe(true);
    menu.querySelector('.item').click();
    expect(picked).toEqual(['Edit']);
    expect(menu.open).toBe(false);
  });
});
