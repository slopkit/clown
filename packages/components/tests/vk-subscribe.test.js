import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '../forms/vk-subscribe.js';

let el;
let events;

function mount(html) {
  document.body.innerHTML = html;
  el = document.querySelector('vk-subscribe');
  events = [];
  for (const type of ['vk-submit', 'vk-reset', 'vk-change', 'vk-input']) {
    document.body.addEventListener(type, record);
  }
}
const record = (e) => events.push([e.type, e.detail]);
const $ = (selector) => el.shadowRoot.querySelector(selector);
const email = () => $('input[type="email"]');
const focused = () => el.shadowRoot.activeElement;
function type(input, value) {
  input.focus();
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}
const submit = () => $('form button[type="submit"]').click();

afterEach(() => {
  for (const t of ['vk-submit', 'vk-reset', 'vk-change', 'vk-input']) document.body.removeEventListener(t, record);
});

describe.each(['letter', 'plain'])('vk-subscribe variant="%s"', (variant) => {
  beforeEach(() => mount(`<vk-subscribe variant="${variant}" heading="By email"></vk-subscribe>`));

  it('labels the field and the form', () => {
    const label = $('label[for]');
    expect(label.htmlFor).toBe(email().id);
    expect(label.textContent).toMatch(/email/i);
    expect($(`#${$('form').getAttribute('aria-labelledby')}`).textContent.trim()).toBe('By email');
  });

  it('checks the address before it emits, and ties the error to the field', () => {
    submit();
    expect(events).toEqual([]);
    expect($('.error').textContent).toBe('Type your email address first.');
    expect(email().getAttribute('aria-describedby').split(' ')).toContain($('.error').id);
    expect(email().getAttribute('aria-invalid')).toBe('true');
    expect(focused()).toBe(email());

    type(email(), 'marta@example');
    submit();
    expect($('.error').textContent).toMatch(/looks incomplete/);
    expect(email().value).toBe('marta@example');

    type(email(), 'marta@example.com');
    expect($('.error').hidden).toBe(true);
    submit();
    expect(events).toEqual([['vk-submit', { email: 'marta@example.com', frequency: null, website: '' }]]);
  });

  it('passes the trap field through and keeps it out of reach', () => {
    const trap = $('input[name="website"]');
    expect(trap.tabIndex).toBe(-1);
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull();
    trap.value = 'http://spam.example';
    type(email(), 'a@b.co');
    submit();
    expect(events[0][1].website).toBe('http://spam.example');
  });

  it('ignores a second submit while pending and keeps the focus', () => {
    type(email(), 'a@b.co');
    $('form button[type="submit"]').focus();
    submit();
    el.status = 'pending';
    expect(focused()).toBe($('form button[type="submit"]'));
    expect($('.live').textContent).toBe('Sending…');
    submit();
    expect(events).toHaveLength(1);
  });

  it('returns to the field with the address when the request fails, twice with the same error', () => {
    for (let i = 0; i < 2; i++) {
      type(email(), 'a@b.co');
      submit();
      el.status = 'pending';
      el.status = 'idle';
      el.error = 'Try again in a minute.';
      expect($('.error').textContent).toBe('Try again in a minute.');
      expect(focused()).toBe(email());
      expect(email().value).toBe('a@b.co');
    }
    type(email(), 'a@b.com');
    expect(el.hasAttribute('error')).toBe(false);
  });

  it('moves to the sent message and back', () => {
    type(email(), 'a@b.co');
    submit();
    el.status = 'sent';
    expect($('form').hidden).toBe(true);
    expect($('.sent').textContent).toContain('a@b.co');
    expect(focused()).toBe($('.sent'));
    $('.link').click();
    expect(el.status).toBe('idle');
    expect(events.at(-1)[0]).toBe('vk-reset');
    expect(focused()).toBe(email());
    expect(email().value).toBe('a@b.co');
  });

  it('announces the sent message when the reader has moved on', () => {
    document.body.insertAdjacentHTML('beforeend', '<button id="other">x</button>');
    type(email(), 'a@b.co');
    submit();
    document.getElementById('other').focus();
    el.status = 'sent';
    expect(document.activeElement.id).toBe('other');
    expect($('.live').textContent).toContain('Check your inbox.');
  });

  it('reports the frequency and keeps inner events inside', () => {
    el.toggleAttribute('frequency', true);
    type(email(), 'a@b.co');
    submit();
    if (variant === 'letter') {
      const select = $('select');
      expect(select.getAttribute('aria-label')).toBe('How often');
      expect(select.value).toBe('daily');
      select.focus();
      select.value = 'now';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      expect(focused()).toBe(select);
    } else {
      const now = $('vk-segmented').shadowRoot.querySelector('[data-value="now"]');
      now.focus();
      now.click();
      expect(now.getAttribute('aria-pressed')).toBe('true');
      expect($('vk-segmented').shadowRoot.activeElement).toBe(now);
    }
    submit();
    expect(events.map(([t, d]) => [t, d.frequency])).toEqual([['vk-submit', 'daily'], ['vk-submit', 'now']]);
    expect(el.getAttribute('frequency-value')).toBe('now');
  });
});

it('writes the sender the way a mail app does', () => {
  mount('<vk-subscribe from-name="Wito" from-address="wito@example.com"></vk-subscribe>');
  expect($('.from .value').textContent).toBe('Wito <wito@example.com>');
  el.removeAttribute('from-name');
  expect($('.from .value').textContent.trim()).toBe('wito@example.com');
});

it('keeps what a password manager adds next to the input away from the button', () => {
  mount('<vk-subscribe></vk-subscribe>');
  const row = [...$('.to').children];
  email().after(document.createElement('div'));
  email().before(document.createElement('div'));
  expect([...$('.to').children]).toEqual(row);
});

it('keeps the typed address when the variant changes', () => {
  mount('<vk-subscribe></vk-subscribe>');
  type(email(), 'a@b.co');
  el.variant = 'plain';
  expect(email().value).toBe('a@b.co');
});

it('escapes attribute text', () => {
  mount('<vk-subscribe heading="&lt;img src=x&gt;" from-name="&lt;b&gt;x" button-label="&lt;i&gt;" status="sent" sent-to="&lt;u&gt;"></vk-subscribe>');
  expect($('img, b, i, u')).toBeNull();
});
