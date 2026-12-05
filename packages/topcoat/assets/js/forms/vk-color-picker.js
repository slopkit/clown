import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text);
    -webkit-tap-highlight-color: transparent;
  }
  :host([disabled]) { opacity: 0.5; pointer-events: none; }

  /* Trigger swatch */
  .swatch {
    --_size: 2rem;
    position: relative;
    width: var(--_size);
    height: var(--_size);
    flex-shrink: 0;
    padding: 0;
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-sm);
    cursor: pointer;
    overflow: hidden;
    background:
      conic-gradient(#0000 90deg, var(--vk-color-border) 0 180deg, #0000 0 270deg, var(--vk-color-border) 0)
      0 0 / 0.6rem 0.6rem;
    transition: box-shadow var(--vk-transition-fast), border-color var(--vk-transition-fast);
  }
  :host([size="sm"]) .swatch { --_size: 1.6rem; }
  :host([size="lg"]) .swatch { --_size: 2.5rem; }
  .swatch:hover { border-color: var(--vk-color-text-muted); }
  .swatch:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  .swatch-color {
    position: absolute;
    inset: 0;
    background: var(--vk-color-primary);
  }

  .value-label {
    font: var(--vk-font-size-xs) / 1.4 var(--vk-font-mono);
    color: var(--vk-color-text-secondary);
    user-select: all;
  }
  :host(:not([show-value])) .value-label { display: none; }

  /* Floating panel */
  .panel {
    position: fixed;
    z-index: 1100;
    display: none;
    flex-direction: column;
    gap: var(--vk-spacing-sm);
    width: 14rem;
    padding: var(--vk-spacing-sm);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-lg);
  }
  :host([open]) .panel {
    display: flex;
    animation: vk-cp-in var(--vk-duration-fast, 120ms) var(--vk-ease-out, ease-out);
  }
  @keyframes vk-cp-in {
    from { opacity: 0; transform: translateY(-4px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([open]) .panel { animation: none; }
  }

  /* Saturation / value field */
  .sv {
    position: relative;
    width: 100%;
    height: 8.5rem;
    border-radius: var(--vk-radius-md);
    cursor: crosshair;
    touch-action: none;
    background:
      linear-gradient(to top, #000, rgba(0,0,0,0)),
      linear-gradient(to right, #fff, rgba(255,255,255,0)),
      hsl(0, 100%, 50%);
  }
  .sv:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  .sv-thumb,
  .hue-thumb {
    position: absolute;
    width: 0.85rem;
    height: 0.85rem;
    border-radius: var(--vk-radius-full);
    border: 2px solid #fff;
    box-shadow: 0 0 0 1px rgba(0,0,0,0.35), var(--vk-shadow-sm);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  /* Hue slider */
  .hue {
    position: relative;
    width: 100%;
    height: 0.85rem;
    border-radius: var(--vk-radius-full);
    cursor: ew-resize;
    touch-action: none;
    background: linear-gradient(
      to right,
      #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%
    );
  }
  .hue:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  .hue-thumb { top: 50%; }

  /* Hex entry */
  .row { display: flex; align-items: center; gap: var(--vk-spacing-xs); }
  .hash { color: var(--vk-color-text-muted); font: var(--vk-font-size-sm) var(--vk-font-mono); }
  .hex-input {
    flex: 1;
    min-width: 0;
    font: var(--vk-font-size-sm) var(--vk-font-mono);
    text-transform: lowercase;
    padding: 0.3rem 0.45rem;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-sm);
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
  }
  .hex-input:focus-visible { outline: none; border-color: var(--vk-color-primary); box-shadow: var(--vk-shadow-focus); }

  .swatches { display: flex; flex-wrap: wrap; gap: 0.3rem; }
  .preset {
    width: 1.1rem;
    height: 1.1rem;
    padding: 0;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-sm);
    cursor: pointer;
  }
  .preset:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
`;

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function normalizeHex(value) {
  if (value == null) return null;
  let h = String(value).trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return `#${h.toLowerCase()}`;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex);
  if (!h) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
  };
}

function rgbToHex(r, g, b) {
  const to = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

function hsvToHex(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

/**
 * @vk-component
 * Color picker with a saturation/value field, hue slider, and hex entry in a popover.
 * @category forms
 * @attr value string — hex color (e.g. #3b82f6)
 * @attr disabled boolean
 * @attr size string values=sm|md|lg
 * @attr show-value boolean — show the hex value next to the swatch
 * @attr swatches string — comma-separated preset hex colors
 * @event vk-input - { value: string } — fires continuously while dragging
 * @event vk-change - { value: string } — fires when a color is committed
 * @example <vk-color-picker value="#6d28d9" show-value></vk-color-picker>
 */
export class VkColorPicker extends VkBase {
  static tag = 'vk-color-picker';
  static observedAttributes = ['value', 'disabled', 'size', 'show-value', 'swatches'];

  _value = '#000000';
  _h = 0;
  _s = 0;
  _v = 0;
  _built = false;
  _reflecting = false;
  _drag = null;

  get value() { return this._value; }
  set value(v) {
    const hex = normalizeHex(v);
    if (!hex) return;
    this._value = hex;
    this._syncFromValue();
    this._reflect();
    this._syncUI();
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get open() { return this.hasAttribute('open'); }

  connectedCallback() {
    this._value = normalizeHex(this.getAttribute('value')) || '#6d28d9';
    super.connectedCallback();
    this._syncFromValue();
    this._syncUI();
    document.addEventListener('pointerdown', this._onDocPointerDown, true);
    document.addEventListener('keydown', this._onDocKeydown);
    window.addEventListener('scroll', this._onReposition, true);
    window.addEventListener('resize', this._onReposition);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('pointerdown', this._onDocPointerDown, true);
    document.removeEventListener('keydown', this._onDocKeydown);
    window.removeEventListener('scroll', this._onReposition, true);
    window.removeEventListener('resize', this._onReposition);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      if (this._reflecting) return;
      const hex = normalizeHex(newVal);
      if (hex && hex !== this._value) {
        this._value = hex;
        this._syncFromValue();
        this._syncUI();
      }
      return;
    }
    this.render();
    this._syncUI();
  }

  _syncFromValue() {
    const { r, g, b } = hexToRgb(this._value);
    const { h, s, v } = rgbToHsv(r, g, b);
    // Preserve hue when saturation/value collapse to gray.
    if (s !== 0) this._h = h;
    this._s = s;
    this._v = v;
  }

  _reflect() {
    this._reflecting = true;
    this.setAttribute('value', this._value);
    this._reflecting = false;
  }

  _presets() {
    const raw = this.getAttribute('swatches');
    if (!raw) return [];
    return raw.split(',').map((s) => normalizeHex(s)).filter(Boolean);
  }

  _syncUI() {
    if (!this._built) return;
    const hueColor = hsvToHex(this._h, 1, 1);
    const sc = this.$('.swatch-color');
    if (sc) sc.style.background = this._value;
    const sv = this.$('.sv');
    if (sv) {
      sv.style.background =
        `linear-gradient(to top, #000, rgba(0,0,0,0)),` +
        `linear-gradient(to right, #fff, rgba(255,255,255,0)),${hueColor}`;
    }
    const svThumb = this.$('.sv-thumb');
    if (svThumb) {
      svThumb.style.left = `${this._s * 100}%`;
      svThumb.style.top = `${(1 - this._v) * 100}%`;
      svThumb.style.background = this._value;
    }
    const hueThumb = this.$('.hue-thumb');
    if (hueThumb) {
      hueThumb.style.left = `${(this._h / 360) * 100}%`;
      hueThumb.style.background = hueColor;
    }
    const hex = this.$('.hex-input');
    if (hex && this._shadow.activeElement !== hex) hex.value = this._value;
    const label = this.$('.value-label');
    if (label) label.textContent = this._value;
  }

  _emit(commit) {
    this._value = hsvToHex(this._h, this._s, this._v);
    this._reflect();
    this._syncUI();
    this.emit(commit ? 'vk-change' : 'vk-input', { value: this._value });
  }

  _openPanel() {
    if (this.disabled || this.open) return;
    const panel = this.$('.panel');
    if (panel) panel.style.visibility = 'hidden';
    this.setAttribute('open', '');
    this.$('.swatch')?.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => {
      this._position();
      if (panel) panel.style.visibility = '';
    });
    this.emit('vk-open');
  }

  _closePanel() {
    if (!this.open) return;
    this.removeAttribute('open');
    this.$('.swatch')?.setAttribute('aria-expanded', 'false');
    this.emit('vk-close');
  }

  _position() {
    const trigger = this.$('.swatch');
    const panel = this.$('.panel');
    if (!trigger || !panel) return;
    const r = trigger.getBoundingClientRect();
    const pw = panel.offsetWidth;
    const ph = panel.offsetHeight;
    const gap = 6;
    let top = r.bottom + gap;
    let left = r.left;
    if (top + ph > window.innerHeight - 8) {
      const above = r.top - ph - gap;
      top = above > 8 ? above : Math.max(8, window.innerHeight - ph - 8);
    }
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  }

  _onReposition = () => { if (this.open) this._position(); };

  _onDocPointerDown = (e) => {
    if (!this.open) return;
    if (e.composedPath().includes(this)) return;
    this._closePanel();
  };

  _onDocKeydown = (e) => {
    if (e.key === 'Escape' && this.open) {
      this._closePanel();
      this.$('.swatch')?.focus();
    }
  };

  _pointFromEvent(e, kind) {
    const el = this.$(kind === 'hue' ? '.hue' : '.sv');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (kind === 'hue') {
      this._h = clamp((e.clientX - rect.left) / rect.width, 0, 1) * 360;
    } else {
      this._s = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      this._v = 1 - clamp((e.clientY - rect.top) / rect.height, 0, 1);
    }
  }

  _onAreaPointerDown(e, kind) {
    if (this.disabled) return;
    e.preventDefault();
    const el = this.$(kind === 'hue' ? '.hue' : '.sv');
    try { el?.setPointerCapture?.(e.pointerId); } catch { /* synthetic / inactive pointer */ }
    this._drag = kind;
    this._pointFromEvent(e, kind);
    this._emit(false);
  }

  _onAreaPointerMove(e, kind) {
    if (this._drag !== kind) return;
    this._pointFromEvent(e, kind);
    this._emit(false);
  }

  _onAreaPointerUp(e, kind) {
    if (this._drag !== kind) return;
    this._drag = null;
    this._emit(true);
  }

  _onAreaKeydown(e, kind) {
    let handled = true;
    const stepS = e.shiftKey ? 0.1 : 0.02;
    const stepH = e.shiftKey ? 10 : 2;
    switch (e.key) {
      case 'ArrowLeft':
        if (kind === 'hue') this._h = clamp(this._h - stepH, 0, 360);
        else this._s = clamp(this._s - stepS, 0, 1);
        break;
      case 'ArrowRight':
        if (kind === 'hue') this._h = clamp(this._h + stepH, 0, 360);
        else this._s = clamp(this._s + stepS, 0, 1);
        break;
      case 'ArrowUp':
        if (kind === 'sv') this._v = clamp(this._v + stepS, 0, 1);
        else handled = false;
        break;
      case 'ArrowDown':
        if (kind === 'sv') this._v = clamp(this._v - stepS, 0, 1);
        else handled = false;
        break;
      default:
        handled = false;
    }
    if (handled) {
      e.preventDefault();
      this._emit(true);
    }
  }

  _onHexInput(e, commit) {
    const hex = normalizeHex(e.target.value);
    if (!hex) return;
    this._value = hex;
    this._syncFromValue();
    this._reflect();
    this._syncUI();
    this.emit(commit ? 'vk-change' : 'vk-input', { value: this._value });
  }

  render() {
    const presets = this._presets();
    const presetHtml = presets.length
      ? `<div class="swatches" role="group" aria-label="Preset colors">${
          presets.map((c) => `<button type="button" class="preset" data-preset="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')
        }</div>`
      : '';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <button type="button" class="swatch" part="swatch" aria-haspopup="dialog" aria-expanded="false" aria-label="Choose color">
        <span class="swatch-color"></span>
      </button>
      <span class="value-label" part="value"></span>
      <div class="panel" part="panel" role="dialog" aria-label="Color picker">
        <div class="sv" tabindex="0" role="slider" aria-label="Saturation and brightness">
          <span class="sv-thumb"></span>
        </div>
        <div class="hue" tabindex="0" role="slider" aria-label="Hue" aria-valuemin="0" aria-valuemax="360">
          <span class="hue-thumb"></span>
        </div>
        <div class="row">
          <span class="hash">#</span>
          <input class="hex-input" type="text" spellcheck="false" autocomplete="off" aria-label="Hex color value" maxlength="7">
        </div>
        ${presetHtml}
      </div>
    `;
    this._built = true;

    const swatch = this.$('.swatch');
    swatch.addEventListener('click', () => (this.open ? this._closePanel() : this._openPanel()));

    const sv = this.$('.sv');
    sv.addEventListener('pointerdown', (e) => this._onAreaPointerDown(e, 'sv'));
    sv.addEventListener('pointermove', (e) => this._onAreaPointerMove(e, 'sv'));
    sv.addEventListener('pointerup', (e) => this._onAreaPointerUp(e, 'sv'));
    sv.addEventListener('keydown', (e) => this._onAreaKeydown(e, 'sv'));

    const hue = this.$('.hue');
    hue.addEventListener('pointerdown', (e) => this._onAreaPointerDown(e, 'hue'));
    hue.addEventListener('pointermove', (e) => this._onAreaPointerMove(e, 'hue'));
    hue.addEventListener('pointerup', (e) => this._onAreaPointerUp(e, 'hue'));
    hue.addEventListener('keydown', (e) => this._onAreaKeydown(e, 'hue'));

    const hex = this.$('.hex-input');
    hex.addEventListener('input', (e) => this._onHexInput(e, false));
    hex.addEventListener('change', (e) => this._onHexInput(e, true));

    this.$$('.preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.value = btn.dataset.preset;
        this.emit('vk-change', { value: this._value });
      });
    });
  }
}

VkColorPicker.define();
