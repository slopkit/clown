import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block;
    position: relative;
    overflow: hidden;
    background: var(--vk-color-surface-sunken);
    border-radius: var(--vk-radius-lg);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vk-color-text) 8%, transparent);
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: var(--vk-img-fit, cover);
    opacity: 0;
    border-radius: inherit;
    transition: opacity var(--vk-duration-base) var(--vk-ease-out);
  }

  img.loaded { opacity: 1; }

  .placeholder {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--vk-spacing-sm);
    color: var(--vk-color-text-muted);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-wide);
    border-radius: inherit;
    background: linear-gradient(
      90deg,
      var(--vk-color-surface-sunken) 25%,
      var(--vk-color-surface-hover) 50%,
      var(--vk-color-surface-sunken) 75%
    );
    background-size: 200% 100%;
    animation: vk-image-shimmer 1.4s var(--vk-ease) infinite;
    transition:
      opacity var(--vk-duration-base) var(--vk-ease-out),
      visibility var(--vk-duration-base) var(--vk-ease-out);
  }

  :host:has(img.loaded) .placeholder {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    animation: none;
  }

  :host:has(img:not(.loaded)[style*="display: none"]) .placeholder,
  :host:has(img:not(.loaded)[style*="display:none"]) .placeholder {
    animation: none;
    background: var(--vk-color-surface-sunken);
    box-shadow: var(--vk-shadow-inner);
  }

  .placeholder-icon {
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    opacity: 0.45;
  }

  :host:has(img:not(.loaded)[style*="display: none"]) .placeholder-icon,
  :host:has(img:not(.loaded)[style*="display:none"]) .placeholder-icon {
    opacity: 0.35;
  }

  .fallback-text {
    display: none;
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-normal);
    letter-spacing: var(--vk-tracking-normal);
    color: var(--vk-color-text-muted);
  }

  :host:has(img:not(.loaded)[style*="display: none"]) .fallback-text,
  :host:has(img:not(.loaded)[style*="display:none"]) .fallback-text {
    display: block;
  }

  @keyframes vk-image-shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
`;

/**
 * @vk-component
 * Image with lazy loading, ratio, and fallback.
 * @category media
 * @attr src string
 * @attr alt string
 * @attr ratio number - Aspect ratio width/height
 * @attr fit string values=cover|contain|fill
 * @attr lazy boolean
 * @slot default - Main content
 * @example <vk-image src="/photo.jpg" alt="Landscape" ratio="1.6" lazy></vk-image>
 */
export class VkImage extends VkBase {
  static tag = 'vk-image';
  static observedAttributes = ['src', 'alt', 'ratio', 'fit', 'lazy'];

  get src() { return this.getAttribute('src') || ''; }
  set src(v) { this.setAttribute('src', v); }

  get alt() { return this.getAttribute('alt') || ''; }
  set alt(v) { this.setAttribute('alt', v); }

  get ratio() { return this.getAttribute('ratio') || ''; }
  set ratio(v) { this.setAttribute('ratio', v); }

  get fit() { return this.getAttribute('fit') || 'cover'; }
  set fit(v) { this.setAttribute('fit', v); }

  get lazy() { return this.hasAttribute('lazy'); }
  set lazy(v) { this.toggleAttribute('lazy', v); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'src' && oldVal !== newVal && newVal) {
      this.render();
    }
  }

  render() {
    const ratio = this.ratio;
    const ratioNum = ratio ? parseFloat(ratio) : 0;
    const padding = ratioNum > 0 ? `padding-bottom: ${(1 / ratioNum) * 100}%` : '';
    const src = this.src;
    const fit = /^(cover|contain|fill|none|scale-down)$/.test(this.fit) ? this.fit : 'cover';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="placeholder" part="placeholder" role="img" aria-label="${escapeHtml(this.alt || 'Image')}">
        <slot name="placeholder">
          <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <path d="M21 15l-5-5L5 21"/>
          </svg>
          <span class="fallback-text">Unable to load image</span>
        </slot>
      </div>
      ${ratio ? `<div style="${padding}"></div>` : ''}
      ${src ? `<img src="${escapeHtml(src)}"
           alt="${escapeHtml(this.alt)}"
           loading="${this.lazy ? 'lazy' : 'eager'}"
           decoding="async"
           style="--vk-img-fit: ${fit}; ${ratio ? 'position:absolute;inset:0;' : ''}">` : ''}
    `;

    const img = this.$('img');
    if (img) {
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add('loaded');
      }
      img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      img.addEventListener('error', () => { img.style.display = 'none'; }, { once: true });
    }
  }
}

VkImage.define();
