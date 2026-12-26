import { beforeEach, describe, expect, it } from 'vitest';
import '../communication/vk-comment-form.js';

let el;
let events;

function mount(attrs = '') {
  document.body.innerHTML = `<div id="host"><vk-comment-form ${attrs}></vk-comment-form></div>`;
  el = document.querySelector('vk-comment-form');
  events = [];
  const record = (e) => events.push([e.type, e.detail]);
  for (const t of ['vk-submit', 'vk-code', 'vk-provider', 'vk-back', 'vk-cancel', 'vk-input', 'vk-change', 'vk-complete']) {
    document.getElementById('host').addEventListener(t, record);
  }
}
const $ = (selector) => el.shadowRoot.querySelector(selector);
const field = (name) => $(`[name="${name}"]`);
const focused = () => el.shadowRoot.activeElement;
function type(name, value) {
  const input = field(name);
  input.focus();
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}
const submit = () => $('.write button[type="submit"]').click();
const shown = (selector) => !$(selector).hidden && !$(selector).closest('[hidden]');
function fill() {
  type('body', 'Fair point.');
  type('name', ' Marta ');
  type('email', 'marta@example.com');
}
/** The hint element a slotted control is described by, within its vk-* field. */
const message = (name) => {
  const ids = field(name).getAttribute('aria-describedby').split(' ');
  return ids.map((id) => el.shadowRoot.getElementById(id)?.textContent).join(' ');
};

describe('vk-comment-form', () => {
  beforeEach(() => mount('github'));

  it('starts as one field and opens on focus or text', () => {
    expect(shown('.more')).toBe(false);
    field('body').focus();
    expect(shown('.more')).toBe(true);

    mount();
    el.value = 'Restored draft';
    expect(shown('.more')).toBe(true);
  });

  it('labels every field', () => {
    for (const name of ['body', 'name', 'email', 'code']) {
      expect($(`label[for="${field(name).id}"]`).textContent).not.toBe('');
    }
  });

  it('shows every missing field, moves to the first and keeps what was typed', () => {
    type('name', 'Marta');
    type('email', 'marta@');
    submit();
    expect(events).toEqual([]);
    expect(Object.keys(el.errors)).toEqual(['body', 'email']);
    expect(focused()).toBe(field('body'));
    expect(message('body')).toContain('Write something first.');
    expect(field('email').getAttribute('aria-invalid')).toBe('true');
    expect(field('email').value).toBe('marta@');
    type('body', 'x');
    expect(Object.keys(el.errors)).toEqual(['email']);
  });

  it('emits the comment', () => {
    fill();
    submit();
    expect(events).toEqual([['vk-submit', { body: 'Fair point.', name: 'Marta', email: 'marta@example.com', website: '' }]]);
  });

  it('submits with Ctrl+Enter', () => {
    fill();
    field('body').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(events).toHaveLength(1);
  });

  it('passes the trap field through', () => {
    fill();
    field('website').value = 'spam';
    submit();
    expect(events[0][1].website).toBe('spam');
    expect(field('website').tabIndex).toBe(-1);
  });

  it('needs only the text for GitHub', () => {
    field('body').focus();
    $('[data-action="github"]').click();
    expect(Object.keys(el.errors)).toEqual(['body']);
    type('body', 'Hello');
    $('[data-action="github"]').click();
    expect(events).toEqual([['vk-provider', { provider: 'github', body: 'Hello' }]]);
  });

  it('ignores submits while pending and keeps the focus on the button', () => {
    fill();
    $('.write button[type="submit"]').focus();
    submit();
    el.pending = true;
    submit();
    $('[data-action="github"]').click();
    expect(events).toHaveLength(1);
    expect(focused()).toBe($('.write button[type="submit"]'));
  });

  it('goes to the code step, back and on, without losing the text', () => {
    fill();
    submit();
    el.pending = true;
    el.pending = false;
    el.step = 'code';
    expect(shown('.draft')).toBe(true);
    expect($('.draft').textContent).toBe('Fair point.');
    expect(focused()).toBe(field('code'));
    expect(message('code')).toContain('marta@example.com');

    $('[data-action="back"]').click();
    expect(events.at(-1)[0]).toBe('vk-back');
    expect(el.step).toBe('write');
    expect(focused()).toBe(field('body'));
    expect(field('body').value).toBe('Fair point.');
    expect(field('email').value).toBe('marta@example.com');
  });

  it('emits a full code, and clears it when it was wrong', () => {
    fill();
    submit();
    el.step = 'code';
    type('code', '12345');
    $('.verify').requestSubmit();
    expect(el.errors.code).toMatch(/all 6 digits/);
    type('code', '123456');
    expect(events.at(-1)).toEqual(['vk-code', { code: '123456' }]);
    el.errors = { code: 'That code is not right.' };
    expect(field('code').value).toBe('');
    expect(focused()).toBe(field('code'));
    expect(message('code')).toContain('That code is not right.');
    type('code', '123456');
    expect(events.filter(([t]) => t === 'vk-code')).toHaveLength(2);
  });

  it('keeps the code and offers to send it again when the request failed', () => {
    fill();
    submit();
    el.step = 'code';
    type('code', '123456');
    el.errors = { form: 'No connection.' };
    expect(field('code').value).toBe('123456');
    expect($('.verify .error').textContent).toBe('No connection.');
    expect(shown('.retry')).toBe(true);
    $('.retry button').click();
    expect(events.filter(([t]) => t === 'vk-code')).toHaveLength(2);
  });

  it('shows an error for a field that is not on screen as a form error', () => {
    fill();
    submit();
    el.step = 'code';
    el.errors = { email: 'That address bounced.' };
    expect($('.verify .error').textContent).toBe('That address bounced.');
  });

  it('keeps text over the limit and says so', () => {
    el.maxlength = 10;
    fill();
    type('body', 'x'.repeat(12));
    submit();
    expect(events).toEqual([]);
    expect(el.errors.body).toBe("That's 2 characters over the limit of 10.");
    expect(el.value).toHaveLength(12);
  });

  it('keeps the text through attribute changes and a move in the page', () => {
    fill();
    for (const [name, value] of [['label', 'Reply'], ['author', 'Marta'], ['mode', 'reply'], ['github', null]]) {
      if (value == null) el.removeAttribute(name);
      else el.setAttribute(name, value);
    }
    document.body.append(el);
    expect(el.value).toBe('Fair point.');
    expect(field('name').value).toBe(' Marta ');
  });

  it('resets the text and keeps the name and email', () => {
    fill();
    submit();
    el.step = 'code';
    el.pending = true;
    el.reset();
    expect([el.value, el.step, el.pending, el.errors]).toEqual(['', 'write', false, {}]);
    expect(shown('.more')).toBe(false);
    expect(field('name').value).toBe(' Marta ');
  });
});

it('does not ask a known author who they are', () => {
  mount('mode="reply" author="Marta" github');
  expect(shown('.who')).toBe(false);
  expect(shown('.github')).toBe(false);
  expect($('.as').textContent).toBe('Posting as Marta');
  type('body', 'Yes');
  submit();
  expect(events).toEqual([['vk-submit', { body: 'Yes', name: '', email: '', website: '' }]]);
});

it('edits: starts with the value, shows Cancel, asks for nothing else', () => {
  mount('mode="edit"');
  el.value = 'Old text';
  expect(field('body').value).toBe('Old text');
  expect(shown('.who')).toBe(false);
  $('[data-action="cancel"]').click();
  expect(events).toEqual([['vk-cancel', {}]]);
  expect(el.value).toBe('Old text');
});

it('takes properties set before the element is attached', () => {
  const form = document.createElement('vk-comment-form');
  form.value = 'Early';
  form.errors = { form: 'Not saved.' };
  document.body.replaceChildren(form);
  el = form;
  expect(field('body').value).toBe('Early');
  expect($('.write .error').textContent).toBe('Not saved.');
});
