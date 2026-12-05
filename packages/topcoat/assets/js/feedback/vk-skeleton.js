import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
  }

  .skeleton {
    background: linear-gradient(90deg,
      var(--vk-color-surface-sunken) 25%,
      var(--vk-color-surface-hover) 50%,
      var(--vk-color-surface-sunken) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.4s var(--vk-ease) infinite;
    border-radius: var(--vk-radius-sm);
  }

  .skeleton-line, .skeleton-avatar, .skeleton-cell, .skeleton-img {
    background: linear-gradient(90deg,
      var(--vk-color-surface-sunken) 25%,
      var(--vk-color-surface-hover) 50%,
      var(--vk-color-surface-sunken) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.4s var(--vk-ease) infinite;
  }

  @keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  /* circle variant */
  :host([variant="circle"]) {
    display: inline-block;
    width: var(--vk-skeleton-size, 3rem);
    height: var(--vk-skeleton-size, 3rem);
  }
  :host([variant="circle"]) .skeleton {
    width: 100%;
    height: 100%;
    border-radius: var(--vk-radius-full);
  }

  /* rect variant */
  :host([variant="rect"]) {
    display: block;
    width: 100%;
    min-height: var(--vk-skeleton-height, 5rem);
  }
  :host([variant="rect"]) .skeleton {
    width: 100%;
    height: 100%;
    min-height: inherit;
    border-radius: var(--vk-radius-md);
  }

  /* text variant */
  :host([variant="text"]) .skeleton {
    height: 1em;
    width: var(--skeleton-width, 100%);
    margin-bottom: var(--vk-spacing-sm);
  }
  :host([variant="text"]) .skeleton:last-child { width: 60%; }

  /* card variant */
  :host([variant="card"]) {
    padding: var(--vk-spacing-lg);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    background: var(--vk-color-surface);
  }
  :host([variant="card"]) .skeleton-img {
    height: 140px;
    background: linear-gradient(90deg,
      var(--vk-color-surface-sunken) 25%,
      var(--vk-color-surface-hover) 50%,
      var(--vk-color-surface-sunken) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.4s var(--vk-ease) infinite;
    border-radius: var(--vk-radius-md);
    margin-bottom: var(--vk-spacing-md);
  }
  :host([variant="card"]) .skeleton-line {
    height: 0.75em;
    margin-bottom: var(--vk-spacing-sm);
    border-radius: var(--vk-radius-sm);
  }
  :host([variant="card"]) .skeleton-line:last-child { width: 60%; }

  /* avatar variant */
  :host([variant="avatar"]) {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-md);
  }
  :host([variant="avatar"]) .skeleton-avatar {
    width: 40px;
    height: 40px;
    border-radius: var(--vk-radius-full);
    flex-shrink: 0;
  }
  :host([variant="avatar"]) .skeleton-text {
    flex: 1;
  }
  :host([variant="avatar"]) .skeleton-text .skeleton-line {
    height: 0.75em;
    margin-bottom: var(--vk-spacing-xs);
    border-radius: var(--vk-radius-sm);
  }
  :host([variant="avatar"]) .skeleton-text .skeleton-line:last-child { width: 50%; }

  /* table variant */
  :host([variant="table"]) .skeleton-row {
    display: flex;
    gap: var(--vk-spacing-md);
    padding: var(--vk-spacing-sm) 0;
    border-bottom: 1px solid var(--vk-color-border);
  }
  :host([variant="table"]) .skeleton-cell {
    height: 1em;
    flex: 1;
  }

  :host([animation="false"]) .skeleton,
  :host([animation="false"]) .skeleton-img,
  :host([animation="false"]) .skeleton-avatar,
  :host([animation="false"]) .skeleton-line,
  :host([animation="false"]) .skeleton-cell {
    animation: none;
    background: var(--vk-color-surface-alt);
  }

  @media (prefers-reduced-motion: reduce) {
    .skeleton,
    .skeleton-img,
    .skeleton-avatar,
    .skeleton-line,
    .skeleton-cell {
      animation: none;
    }
  }
`;

/**
 * @vk-component
 * Loading placeholder shimmer.
 * @category feedback
 * @attr variant string values=text|circle|rect|card
 * @attr lines number - Lines for text/card variant
 * @attr animation boolean
 * @slot default - Main content
 * @example <vk-skeleton variant="card" lines="3"></vk-skeleton>
 */
export class VkSkeleton extends VkBase {
  static tag = 'vk-skeleton';
  static observedAttributes = ['variant', 'lines', 'animation'];

  get variant() { return this.getAttribute('variant') || 'text'; }
  set variant(v) { this.setAttribute('variant', v); }

  get lines() {
    const n = parseInt(this.getAttribute('lines'), 10);
    return Number.isFinite(n) && n > 0 ? n : 3;
  }
  set lines(v) { this.setAttribute('lines', v); }

  get animation() { return this.getAttribute('animation') !== 'false'; }
  set animation(v) { this.setAttribute('animation', String(v)); }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'status');
    this.setAttribute('aria-busy', 'true');
    if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Loading');
    }
  }

  render() {
    let html = `<style>${styles}</style>`;

    switch (this.variant) {
      case 'circle':
      case 'rect': {
        html += '<div class="skeleton"></div>';
        break;
      }
      case 'text': {
        for (let i = 0; i < this.lines; i++) {
          html += `<div class="skeleton"></div>`;
        }
        break;
      }
      case 'card': {
        html += `<div class="skeleton-img"></div>`;
        for (let i = 0; i < this.lines; i++) {
          html += `<div class="skeleton-line"></div>`;
        }
        break;
      }
      case 'avatar': {
        html += `<div class="skeleton-avatar"></div>
                 <div class="skeleton-text">
                   <div class="skeleton-line"></div>
                   <div class="skeleton-line"></div>
                 </div>`;
        break;
      }
      case 'table': {
        for (let r = 0; r < this.lines; r++) {
          html += `<div class="skeleton-row">`;
          for (let c = 0; c < 4; c++) {
            const w = 60 + Math.random() * 40;
            html += `<div class="skeleton skeleton-cell" style="max-width:${w}%"></div>`;
          }
          html += `</div>`;
        }
        break;
      }
      default: {
        html += `<div class="skeleton"></div>`;
      }
    }

    this._shadow.innerHTML = html;
  }
}

VkSkeleton.define();
