import { VkBase } from '@slopkit/core/vk-base.js';
import {
  getSystemDisplayName,
  getSystemLogoMarkup,
  resolveSystemId,
} from '@slopkit/media/vk-system-logos.js';

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    --vk-system-logo-size-auth: 24px;
    width: var(--vk-system-logo-size, var(--vk-system-logo-size-auth));
    height: var(--vk-system-logo-size, var(--vk-system-logo-size-auth));
    flex-shrink: 0;
    color: var(--vk-color-text);
  }

  svg {
    width: 100%;
    height: 100%;
    display: block;
  }
`;

/**
 * @vk-component
 * Operating system and Linux distribution logo.
 * @category media
 * @attr system string - OS or distro name (e.g. macOS, Windows, Ubuntu 24.04, NixOS)
 * @attr size string|number default=24
 * @attr label string - Accessible label (defaults to resolved system name)
 * @example <vk-system-logo system="Ubuntu" size="32"></vk-system-logo>
 * @example <vk-system-logo system="NixOS" size="24" label="NixOS"></vk-system-logo>
 */
export class VkSystemLogo extends VkBase {
  static tag = 'vk-system-logo';
  static observedAttributes = ['system', 'size', 'label'];

  get system() { return this.getAttribute('system') || ''; }
  set system(v) { this.setAttribute('system', v); }

  get size() { return this.getAttribute('size') || '24'; }
  set size(v) { this.setAttribute('size', v); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  _cssSize() {
    const size = this.size.trim();
    if (/^\d+(\.\d+)?$/.test(size)) return `${size}px`;
    if (/^\d+(\.\d+)?(px|em|rem|%|vw|vh|ch|ex|cqw|cqh|cqmin|cqi|cqb)$/.test(size)) return size;
    return '24px';
  }

  _resolvedId() {
    return resolveSystemId(this.system);
  }

  _resolvedLabel() {
    return this.label || getSystemDisplayName(this._resolvedId());
  }

  _applyA11y() {
    const label = this._resolvedLabel();
    this.setAttribute('role', 'img');
    this.setAttribute('aria-label', label);
    this.removeAttribute('aria-hidden');
    this.dataset.system = this._resolvedId();
  }

  render() {
    const cssSize = this._cssSize();
    const markup = getSystemLogoMarkup(this.system);

    this._applyA11y();

    this.style.setProperty('--vk-system-logo-size-auth', cssSize);

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" part="logo">
        ${markup}
      </svg>
    `;
  }
}

VkSystemLogo.define();
