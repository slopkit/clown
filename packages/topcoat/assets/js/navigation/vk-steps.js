import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    width: 100%;
  }

  .steps {
    display: flex;
    width: 100%;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  :host([orientation="horizontal"]) .steps {
    flex-direction: row;
    align-items: flex-start;
  }

  :host([orientation="vertical"]) .steps {
    flex-direction: column;
    gap: 0;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .step {
    display: flex;
    flex: 1;
    position: relative;
  }

  :host([orientation="vertical"]) .step {
    flex: none;
  }

  .step-content {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-sm) 0;
  }

  :host([orientation="vertical"]) .step-content {
    padding: var(--vk-spacing-md) 0;
  }

  .index {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--vk-radius-full);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-semibold);
    flex-shrink: 0;
    transition: all var(--vk-transition-fast);
  }

  .step.completed .index {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs);
  }
  .step.active .index {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: 0 0 0 4px var(--vk-color-primary-light), var(--vk-shadow-sm);
  }
  .step.pending .index {
    background: var(--vk-color-surface);
    color: var(--vk-color-text-muted);
    border: 1.5px solid var(--vk-color-border-strong);
  }

  .label {
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
  }
  .step.pending .label { color: var(--vk-color-text-muted); }

  .desc {
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-secondary);
  }

  .connector {
    flex: 1;
    min-height: 2px;
    min-width: 2px;
    background: var(--vk-color-border);
    margin: 0 var(--vk-spacing-sm);
    align-self: center;
  }
  .step.completed .connector { background: var(--vk-color-primary); }
  .step:last-child .connector { display: none; }

  :host([orientation="vertical"]) .connector {
    width: 2px;
    min-height: 32px;
    margin: 0 0 0 15px;
  }

  :host([size="sm"]) .index { width: 24px; height: 24px; font-size: var(--vk-font-size-xs); }
  :host([size="sm"]) .connector { margin: 0 var(--vk-spacing-xs); }
`;

/**
 * @vk-component
 * Multi-step progress indicator.
 * @category navigation
 * @attr labels string - Comma-separated step labels
 * @attr current number default=0
 * @attr orientation string values=horizontal|vertical
 * @attr size string
 * @slot default - Main content
 * @example <vk-steps labels="Account,Profile,Done" current="1"></vk-steps>
 */
export class VkSteps extends VkBase {
  static tag = 'vk-steps';
  static observedAttributes = ['orientation', 'current', 'size'];

  get orientation() { return this.getAttribute('orientation') || 'horizontal'; }
  set orientation(v) { this.setAttribute('orientation', v); }

  get current() { return parseInt(this.getAttribute('current')) || 0; }
  set current(v) { this.setAttribute('current', v); this.render(); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  render() {
    const labels = this.getAttribute('labels') || '';
    const labelList = labels.split(',').map(l => l.trim()).filter(Boolean);
    const current = Math.min(Math.max(0, this.current), Math.max(0, labelList.length - 1));

    let html = `<style>${styles}</style><ol class="steps" part="list">`;

    labelList.forEach((label, i) => {
      const status = i < current ? 'completed' : i === current ? 'active' : 'pending';
      const icon = status === 'completed' ? '<span aria-hidden="true">&#10003;</span>' : `<span aria-hidden="true">${i + 1}</span>`;
      const statusLabel = status === 'completed' ? 'Completed: ' : status === 'active' ? 'Current step: ' : 'Upcoming: ';

      html += `<li class="step ${status}" part="step step-${status}"${status === 'active' ? ' aria-current="step"' : ''}>
        <div class="step-content">
          <div class="index" part="index">${icon}</div>
          <div>
            <div class="label" part="label"><span class="sr-only">${statusLabel}</span>${escapeHtml(label)}</div>
          </div>
        </div>
        <div class="connector" part="connector" aria-hidden="true"></div>
      </li>`;
    });

    html += '</ol>';

    this._shadow.innerHTML = html;
  }
}

VkSteps.define();
