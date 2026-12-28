import { afterEach, expect, it } from 'vitest';
import '../forms/vk-button.js';

const proxies = (el) => el.querySelectorAll('button[data-vk-proxy]').length;

afterEach(() => { document.body.innerHTML = ''; });

it('adds its submitter only in a document, so a template keeps its nodes', () => {
  const button = document.createElement('vk-button');
  button.setAttribute('type', 'submit');
  button.textContent = 'Save';
  expect(button.childNodes).toHaveLength(1);

  const form = document.createElement('form');
  form.append(button);
  document.body.append(form);
  expect(proxies(button)).toBe(1);
  expect(button.form).toBe(form);
});

it('submits its form once, as the submitter', () => {
  document.body.innerHTML = '<form><vk-button type="submit" name="intent" value="publish">Publish</vk-button></form>';
  const form = document.querySelector('form');
  const heard = [];
  form.addEventListener('submit', (e) => { e.preventDefault(); heard.push([e.submitter.name, e.submitter.value]); });
  document.querySelector('vk-button').click();
  expect(heard).toEqual([['intent', 'publish']]);
});

it('drops the submitter when it stops being a submit button', () => {
  document.body.innerHTML = '<form><vk-button type="submit">Go</vk-button></form>';
  const button = document.querySelector('vk-button');
  button.setAttribute('type', 'button');
  expect(proxies(button)).toBe(0);
});
