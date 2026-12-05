import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-icon.js';

const styles = `
  :host {
    --vk-accent: var(--vk-color-info);
    --vk-callout-icon-color: var(--vk-accent);
    display: block; padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-radius: var(--vk-radius-md); border: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); line-height: 1.55;
    box-shadow: inset 3px 0 0 0 var(--vk-accent);
    background: var(--vk-color-surface-alt); color: var(--vk-color-text);
  }
  /* Research tones — tinted */
  :host([variant="note"]) { --vk-accent: var(--vk-color-info); background: var(--vk-color-info-light); border-color: color-mix(in srgb, var(--vk-color-info) 25%, transparent); }
  :host([variant="tip"]) { --vk-accent: var(--vk-color-success); background: var(--vk-color-success-light); border-color: color-mix(in srgb, var(--vk-color-success) 25%, transparent); }
  :host([variant="important"]) { --vk-accent: var(--vk-color-warning); background: var(--vk-color-warning-light); border-color: color-mix(in srgb, var(--vk-color-warning) 25%, transparent); }

  /* Status tones — quiet surface, the coloured rule on the left carries the tone */
  :host([variant="neutral"]),
  :host([variant="accent"]),
  :host([variant="success"]),
  :host([variant="muted"]),
  :host([variant="danger"]) { background: var(--vk-color-surface); }
  :host([variant="neutral"]) { --vk-accent: var(--vk-color-border-strong); --vk-callout-icon-color: var(--vk-color-text-secondary); }
  :host([variant="accent"]) { --vk-accent: var(--vk-color-primary); --vk-callout-icon-color: var(--vk-color-primary); }
  :host([variant="success"]) { --vk-accent: var(--vk-color-success); --vk-callout-icon-color: var(--vk-color-success-text); }
  :host([variant="muted"]) { --vk-accent: var(--vk-color-text-muted); --vk-callout-icon-color: var(--vk-color-text-secondary); }
  :host([variant="danger"]) { --vk-accent: var(--vk-color-danger); --vk-callout-icon-color: var(--vk-color-danger-text); }

  .wrap { display: flex; gap: var(--vk-spacing-sm); align-items: flex-start; }
  .icon { display: contents; color: var(--vk-callout-icon-color); }
  .icon vk-icon,
  ::slotted([slot="icon"]) {
    --vk-icon-size: 1.15em;
    flex: none;
    width: 1.15em;
    height: 1.15em;
    margin-top: 0.2em;
    color: var(--vk-callout-icon-color);
  }
  .content { flex: 1; min-width: 0; }
  .title {
    font-weight: var(--vk-font-weight-semibold); font-size: var(--vk-font-size-sm);
    margin-bottom: var(--vk-spacing-xs); color: var(--vk-color-text);
  }
  .title:empty { display: none; }
  .body { color: var(--vk-color-text-secondary); }
  ::slotted(p) { margin: 0; }
  ::slotted(p:not(:last-child)) { margin-bottom: var(--vk-spacing-xs); }
`;

/**
 * @vk-component
 * Aside box for research notes and status notes, with an optional leading icon.
 * @category feedback
 * @attr variant string values=note|tip|important|neutral|accent|success|muted|danger default=note - Research tones are tinted; status tones (neutral, accent, success, muted, danger) sit on the surface with a coloured left rule
 * @attr title string - Bold heading line
 * @attr icon string - vk-icon name shown at the start (e.g. map, rocket, copy, ban)
 * @slot default - Main content
 * @slot title - Rich heading (used when the title attribute is absent)
 * @slot icon - Custom leading icon (overrides the icon attribute)
 * @css-var --vk-accent - Colour of the left rule
 * @example <vk-callout variant="accent" icon="map"><b>On roadmap.</b> Accepted and planned. Voting stays open until it ships.</vk-callout>
 */
export class VkCallout extends VkBase {
  static tag = 'vk-callout';
  static observedAttributes = ['variant', 'title', 'icon'];

  get variant() { return this.getAttribute('variant') || 'note'; }
  set variant(v) { this.setAttribute('variant', v); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name !== 'variant') this.render();
  }

  render() {
    const title = this.getAttribute('title') || '';
    const icon = this.getAttribute('icon') || '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="wrap">
        <span class="icon" part="icon"><slot name="icon">${icon ? `<vk-icon name="${escapeHtml(icon)}"></vk-icon>` : ''}</slot></span>
        <div class="content">
          ${title ? `<div class="title" part="title">${escapeHtml(title)}</div>` : '<slot name="title"></slot>'}
          <div class="body" part="body"><slot></slot></div>
        </div>
      </div>
    `;
  }
}

VkCallout.define();
