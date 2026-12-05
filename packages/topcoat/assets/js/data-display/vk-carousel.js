import { VkBase } from '@slopkit/core/vk-base.js';

const chevronLeft = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>`;
const chevronRight = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>`;

const styles = `
  :host {
    display: block;
    position: relative;
    overflow: hidden;
    border-radius: var(--vk-radius-xl);
    container-type: inline-size;
    font-family: var(--vk-font-family);
    isolation: isolate;
  }

  .track {
    display: flex;
    height: 100%;
    transition: transform var(--vk-transition-slow);
  }

  .slide {
    flex: 0 0 100%;
    min-width: 0;
  }

  .btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border-radius: var(--vk-radius-full);
    border: 1px solid var(--vk-color-border);
    background: color-mix(in srgb, var(--vk-color-surface) 82%, transparent);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    color: var(--vk-color-text-secondary);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--vk-shadow-md);
    transition:
      transform var(--vk-transition-base),
      box-shadow var(--vk-transition-base),
      border-color var(--vk-transition-fast),
      color var(--vk-transition-fast),
      background var(--vk-transition-fast);
  }

  .btn:hover {
    transform: translateY(calc(-50% - 2px));
    border-color: var(--vk-color-border-strong);
    color: var(--vk-color-primary);
    background: color-mix(in srgb, var(--vk-color-surface) 92%, transparent);
    box-shadow: var(--vk-shadow-lg);
  }

  .btn:active {
    transform: translateY(-50%) scale(0.96);
  }

  .btn:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-md), var(--vk-shadow-focus);
  }

  .btn:focus-visible:hover {
    box-shadow: var(--vk-shadow-lg), var(--vk-shadow-focus);
  }

  .btn svg {
    display: block;
    flex-shrink: 0;
  }

  .btn-prev { left: var(--vk-spacing-md); }
  .btn-next { right: var(--vk-spacing-md); }

  .dots {
    position: absolute;
    bottom: var(--vk-spacing-md);
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    z-index: 2;
  }

  .dot {
    width: 0.5rem;
    height: 0.5rem;
    padding: 0;
    border-radius: var(--vk-radius-full);
    background: var(--vk-color-border-strong);
    border: none;
    cursor: pointer;
    transition:
      width var(--vk-transition-base),
      background var(--vk-transition-fast);
  }

  .dot:hover:not(.active) {
    background: var(--vk-color-text-muted);
  }

  .dot:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .dot.active {
    width: 1.5rem;
    background: var(--vk-color-primary);
  }

  :host([hide-controls]) .btn { display: none; }
  :host([hide-controls]) .dots { display: none; }
`;

/**
 * @vk-component
 * Slide carousel with prev/next and dots.
 * @category data-display
 * @attr current number default=0
 * @attr hide-controls boolean
 * @slot slide-N - One slot per child (auto-assigned)
 * @example <vk-carousel style="aspect-ratio:16/9"> <div>Slide 1</div> <div>Slide 2</div> </vk-carousel>
 */
export class VkCarousel extends VkBase {
  static tag = 'vk-carousel';
  static observedAttributes = ['hide-controls', 'current'];
  _current = 0;

  get hideControls() { return this.hasAttribute('hide-controls'); }
  set hideControls(v) { this.toggleAttribute('hide-controls', v); }

  get current() { return parseInt(this.getAttribute('current'), 10) || 0; }
  set current(v) { this.setAttribute('current', v); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'current') {
      this._goTo(parseInt(newVal, 10) || 0);
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'group');
    this.setAttribute('aria-roledescription', 'carousel');
    if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Carousel');
    }
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
    this._shadow.addEventListener('click', this);
    this.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this.removeEventListener('keydown', this);
  }

  handleEvent(e) {
    if (e.type === 'keydown') {
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.prev(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.next(); }
      else if (e.key === 'Home') { e.preventDefault(); this._goTo(0); }
      else if (e.key === 'End') { e.preventDefault(); this._goTo(this.children.length - 1); }
      return;
    }
    if (e.target.closest('.btn-next')) this.next();
    if (e.target.closest('.btn-prev')) this.prev();
    const dot = e.target.closest('.dot');
    if (dot) {
      const idx = parseInt(dot.dataset.index, 10);
      this._goTo(idx);
    }
  }

  next() { this._goTo(this._current + 1); }
  prev() { this._goTo(this._current - 1); }

  _goTo(idx) {
    const slides = this.$$('.slide');
    if (!slides.length) return;
    this._current = ((idx % slides.length) + slides.length) % slides.length;
    const track = this.$('.track');
    if (track) track.style.transform = `translateX(-${this._current * 100}%)`;

    slides.forEach((slide, i) => {
      const active = i === this._current;
      slide.toggleAttribute('inert', !active);
      slide.setAttribute('aria-hidden', String(!active));
    });

    this.$$('.dot').forEach((dot, i) => {
      const active = i === this._current;
      dot.classList.toggle('active', active);
      if (active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  render() {
    const count = this.children.length;
    let slidesHtml = '';
    for (let i = 0; i < count; i++) {
      slidesHtml += `<div class="slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${count}"><slot name="slide-${i}"></slot></div>`;
    }
    let dotsHtml = '';
    for (let i = 0; i < count; i++) {
      dotsHtml += `<button class="dot" data-index="${i}" type="button" aria-label="Go to slide ${i + 1}"></button>`;
    }

    const showControls = count > 1;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="track">${slidesHtml}</div>
      ${showControls ? `<button class="btn btn-prev" type="button" aria-label="Previous slide">${chevronLeft}</button>
      <button class="btn btn-next" type="button" aria-label="Next slide">${chevronRight}</button>
      <div class="dots" role="group" aria-label="Choose slide">${dotsHtml}</div>` : ''}
    `;

    Array.from(this.children).forEach((child, i) => {
      child.setAttribute('slot', `slide-${i}`);
    });

    this._goTo(this.current);
  }
}

VkCarousel.define();
