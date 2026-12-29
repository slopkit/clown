import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { faceSvg } from '@slopkit/core/vk-face.js';

// The `user` icon of vk-icon, inline: importing vk-icon for it would add the
// whole icon set to every component that shows an avatar.
const userIcon = '<svg viewBox="0 0 24 24" focusable="false"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

const styles = `
  :host {
    display: inline-flex;
    position: relative;
    --vk-avatar-size-auth: 40px;
    width: var(--vk-avatar-size, var(--vk-avatar-size-auth));
    height: var(--vk-avatar-size, var(--vk-avatar-size-auth));
    border-radius: var(--vk-avatar-radius, var(--vk-radius-full));
    overflow: hidden;
    flex-shrink: 0;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vk-color-text) 8%, transparent);
  }

  :host([square]) {
    border-radius: var(--vk-avatar-radius, var(--vk-radius-md));
  }

  :host([size="xs"]) { --vk-avatar-size-auth: 24px; }
  :host([size="sm"]) { --vk-avatar-size-auth: 32px; }
  :host([size="md"]) { --vk-avatar-size-auth: 40px; }
  :host([size="lg"]) { --vk-avatar-size-auth: 56px; }
  :host([size="xl"]) { --vk-avatar-size-auth: 72px; }
  :host([size="2xl"]) { --vk-avatar-size-auth: 96px; }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, var(--vk-color-primary-light), color-mix(in srgb, var(--vk-color-primary-light) 60%, var(--vk-color-primary) 14%));
    /* The primary colour is a fill; as text on its own tint it needs the text colour mixed in. */
    color: var(--vk-color-primary-text, color-mix(in oklab, var(--vk-color-primary) 40%, var(--vk-color-text)));
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: calc(var(--vk-avatar-size, 40px) * 0.4);
    letter-spacing: var(--vk-tracking-snug);
    text-transform: uppercase;
    user-select: none;
  }

  .face { display: block; width: 100%; height: 100%; }

  .fallback svg {
    width: calc(var(--vk-avatar-size, 40px) * 0.55);
    height: calc(var(--vk-avatar-size, 40px) * 0.55);
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .badge {
    position: absolute;
    bottom: 0;
    right: 0;
    width: calc(var(--vk-avatar-size) * 0.28);
    height: calc(var(--vk-avatar-size) * 0.28);
    border-radius: var(--vk-radius-full);
    border: 2px solid var(--vk-color-surface);
    background: var(--vk-color-success);
    box-shadow: var(--vk-shadow-xs);
  }

  :host([status="online"]) .badge { background: var(--vk-color-success); }
  :host([status="away"]) .badge { background: var(--vk-color-warning); }
  :host([status="busy"]) .badge { background: var(--vk-color-danger); }
  :host([status="offline"]) .badge { background: var(--vk-color-text-muted); }
`;

/**
 * @vk-component
 * Avatar of a person or an agent, from an image, initials or a generated face, with an optional status.
 * @category media
 * @attr src string
 * @attr initials string
 * @attr face string - Seed for a generated face, such as the name of an agent: the same seed always gives the same face. Goes well with `square`
 * @attr size string|number values=sm|md|lg
 * @attr square boolean
 * @attr status string values=online|away|offline|busy
 * @attr alt string default=avatar - Image alt text
 * @slot default - Main content
 * @example <vk-avatar initials="AB" status="online"></vk-avatar>
 */
export class VkAvatar extends VkBase {
  static tag = 'vk-avatar';
  static observedAttributes = ['src', 'alt', 'initials', 'face', 'size', 'square', 'status'];

  get src() { return this.getAttribute('src') || ''; }
  set src(v) { this.setAttribute('src', v); }

  get alt() { return this.getAttribute('alt') || 'avatar'; }
  set alt(v) { this.setAttribute('alt', v); }

  get initials() { return this.getAttribute('initials') || ''; }
  set initials(v) { this.setAttribute('initials', v); }

  get face() { return this.getAttribute('face') || ''; }
  set face(v) { this.setAttribute('face', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get square() { return this.hasAttribute('square'); }
  set square(v) { this.toggleAttribute('square', v); }

  get status() { return this.getAttribute('status') || ''; }
  set status(v) { this.setAttribute('status', v); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'src' && oldVal !== newVal) {
      this.render();
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  render() {
    const src = this.src;
    const alt = this.alt;
    const initials = this.initials.slice(0, 2);
    const status = this.status;
    const statusBadge = status
      ? `<div class="badge" part="badge" aria-hidden="true"></div>`
      : '';

    // Expose the avatar as a single labelled image; inner fallback content
    // (initials / icon) is therefore decorative.
    const a11yLabel = alt || initials || 'avatar';
    this.setAttribute('role', 'img');
    this.setAttribute('aria-label', status ? `${a11yLabel} (${status})` : a11yLabel);

    let content;
    if (src) {
      content = `<img src="${escapeHtml(src)}" alt="">`;
    } else if (this.face) {
      content = faceSvg(this.face, '100%');
    } else if (initials) {
      content = `<div class="fallback" aria-hidden="true">${escapeHtml(initials)}</div>`;
    } else {
      content = `<div class="fallback" aria-hidden="true">${userIcon}</div>`;
    }

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${content}
      ${statusBadge}
      <slot name="badge"></slot>
    `;

    const img = this.$('img');
    if (img) {
      img.addEventListener('error', () => {
        img.style.display = 'none';
        const fb = document.createElement('div');
        fb.className = 'fallback';
        fb.setAttribute('aria-hidden', 'true');
        fb.textContent = initials || (alt || '?').charAt(0).toUpperCase();
        img.replaceWith(fb);
      }, { once: true });
    }
  }
}

VkAvatar.define();
