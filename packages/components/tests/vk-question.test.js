import { beforeEach, describe, expect, it } from 'vitest';
import '../communication/vk-question.js';

let el;
let events;
const OPTIONS = JSON.stringify([{ value: 'a', label: 'After', hint: 'recommended' }, { value: 'b', label: 'Before', detail: '<b>x</b>' }]);

function mount(attrs = '', inside = '') {
  document.body.innerHTML = `<vk-question heading="Which?" ${attrs}>${inside}</vk-question>`;
  el = document.querySelector('vk-question');
  events = [];
  for (const type of ['vk-answer', 'vk-change']) el.addEventListener(type, (e) => events.push([type, e.detail]));
}
const withOptions = (attrs = '', inside = '') => mount(`options='${OPTIONS}' ${attrs}`, inside);
const $ = (s) => el.shadowRoot.querySelector(s);
const $$ = (s) => [...el.shadowRoot.querySelectorAll(s)];
const checked = () => $$('.option').map((o) => o.getAttribute('aria-checked') === 'true');
const type = (text) => { $('input').value = text; $('input').dispatchEvent(new Event('input', { bubbles: true })); };
const enter = () => $('input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
const button = () => $('vk-button');

describe('vk-question', () => {
  beforeEach(() => withOptions());

  it('waits for a choice, and sends it with the note', () => {
    expect(button().hasAttribute('disabled')).toBe(true);
    type('As before.');
    enter();
    expect(events).toEqual([]);
    $$('.option')[1].click();
    expect(button().hasAttribute('disabled')).toBe(false);
    button().click();
    expect(events).toEqual([['vk-change', { value: 'b' }], ['vk-answer', { value: 'b', note: 'As before.' }]]);
  });
  it('proposes an answer, and moves through them with the arrow keys', () => {
    withOptions('value="a"');
    expect(checked()).toEqual([true, false]);
    el.focus();
    el.shadowRoot.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(checked()).toEqual([false, true]);
    expect(el.shadowRoot.activeElement).toBe($$('.option')[1]);
    expect($$('.option').map((o) => o.tabIndex)).toEqual([-1, 0]);
  });
  it('takes a note alone as the answer only when it may', () => {
    mount();
    type(' Call it basket ');
    enter();
    expect(events).toEqual([['vk-answer', { value: '', note: 'Call it basket' }]]);
    withOptions('free value="a"');
    $$('.option')[0].click();
    expect(checked()).toEqual([false, false]);
    type('Neither');
    enter();
    expect(events.at(-1)).toEqual(['vk-answer', { value: '', note: 'Neither' }]);
  });
  it('keeps the choice and the note while the same question arrives again', () => {
    $$('.option')[1].click();
    type('half a sen');
    el.options = JSON.parse(OPTIONS);
    el.heading = 'Which one?';
    el.pending = true;
    expect(el.note).toBe('half a sen');
    expect(el.value).toBe('b');
    expect(button().hasAttribute('disabled')).toBe(true);
    el.reset();
    expect([el.note, el.value]).toEqual(['', '']);
  });
  it('forgets a choice that is no longer among the options', () => {
    $$('.option')[1].click();
    el.options = [{ value: 'a', label: 'After' }];
    expect(el.value).toBe('');
  });
  it('can be read and not answered', () => {
    withOptions('readonly', '<span slot="foot">Only Marta can answer.</span>');
    $$('.option')[0].click();
    expect(events).toEqual([]);
    expect($('.act').hidden).toBe(true);
    expect($('slot[name="foot"]').hidden).toBe(false);
  });
  it('writes labels as text', () => {
    expect($('small b')).toBe(null);
    expect($('small').textContent).toBe('<b>x</b>');
  });
});
