/**
 * The required-field error summary shared by `vk-form` and `vk-form-dialog`:
 * its styles, and showing and clearing it in a rendered form.
 */
import { escapeHtml } from '@slopkit/core/vk-utils.js';

export const formSummaryStyles = `
  .summary {
    padding: var(--vk-spacing-md);
    margin-bottom: var(--vk-spacing-md);
    background: var(--vk-color-danger-light);
    border: 1px solid color-mix(in srgb, var(--vk-color-danger) 30%, transparent);
    border-radius: var(--vk-radius-md);
    box-shadow: inset 3px 0 0 0 var(--vk-color-danger);
    color: var(--vk-color-danger-text);
    font-size: var(--vk-font-size-sm);
    line-height: 1.5;
  }

  .summary ul {
    margin: var(--vk-spacing-xs) 0 0;
    padding-left: var(--vk-spacing-lg);
  }
`;

/**
 * Show `errors` in the summary box at the top of the form, creating the box on
 * first use, and focus it.
 * @param {ShadowRoot} shadow
 * @param {string[]} errors
 */
export function showFormErrors(shadow, errors) {
  let summary = shadow.querySelector('.summary');
  if (!summary) {
    summary = document.createElement('div');
    summary.className = 'summary';
    summary.setAttribute('role', 'alert');
    summary.setAttribute('aria-live', 'assertive');
    summary.tabIndex = -1;
    shadow.querySelector('form').prepend(summary);
  }
  summary.innerHTML = `<strong>${errors.length} error(s):</strong><ul>${errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`;
  summary.focus();
}

/** Remove the error summary if it is shown. @param {ShadowRoot} shadow */
export function clearFormErrors(shadow) {
  shadow.querySelector('.summary')?.remove();
}
