import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-icon.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-xl);
    box-shadow: var(--vk-shadow-sm);
    overflow: hidden;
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

  .header {
    padding: var(--vk-spacing-md) var(--vk-spacing-lg) 0;
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
  }
  .header:empty { display: none; }

  .player-wrap {
    padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-bottom: 1px solid var(--vk-color-border);
  }

  audio {
    display: block;
    width: 100%;
    height: 2.5rem;
  }

  .segments {
    display: flex;
    flex-direction: column;
    gap: var(--vk-spacing-2xs);
    padding: var(--vk-spacing-sm) var(--vk-spacing-lg) var(--vk-spacing-md);
  }

  .segment-btn {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    width: 100%;
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
    background: transparent;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md);
    cursor: pointer;
    font: inherit;
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-secondary);
    text-align: left;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }
  .segment-btn:hover {
    background: var(--vk-color-surface-hover);
    color: var(--vk-color-text);
  }
  .segment-btn:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }
  .segment-btn.active {
    background: var(--vk-color-primary-light);
    border-color: var(--vk-color-primary);
    color: var(--vk-color-primary);
    font-weight: var(--vk-font-weight-medium);
  }

  .segment-icon {
    flex-shrink: 0;
    color: currentColor;
  }

  .segment-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .segment-time {
    flex-shrink: 0;
    font-size: var(--vk-font-size-xs);
    font-variant-numeric: tabular-nums;
    color: var(--vk-color-text-muted);
  }
  .segment-btn.active .segment-time {
    color: var(--vk-color-primary);
  }

  .segments:empty { display: none; }
`;

/** @param {number} sec */
function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

/**
 * @vk-component
 * Audio player with segment playback and native controls.
 * @category media
 * @attr src string - Audio source URL
 * @attr segments string - JSON array of { id, start, end, label }
 * @attr label string - Player title
 * @event vk-segment-play - { id, start, end }
 * @event vk-play
 * @event vk-pause
 * @example <vk-audio src="/audio.mp3" segments='[{"id":"a","start":0,"end":30,"label":"Intro"}]' label="Recording"></vk-audio>
 */
export class VkAudio extends VkBase {
  static tag = 'vk-audio';
  static observedAttributes = ['src', 'segments', 'label'];

  /** @type {HTMLAudioElement|null} */
  _audio = null;

  /** @type {number|null} */
  _segmentEnd = null;

  /** @type {string|null} */
  _activeSegmentId = null;

  get src() { return this.getAttribute('src') || ''; }
  set src(v) { this.setAttribute('src', v); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this._unbindAudio();
  }

  handleEvent(e) {
    const btn = e.target.closest('.segment-btn');
    if (!btn || !this._audio) return;

    const id = btn.dataset.id;
    const start = parseFloat(btn.dataset.start);
    const end = parseFloat(btn.dataset.end);
    const label = btn.dataset.label || id;

    if (!Number.isFinite(start) || !Number.isFinite(end)) return;

    this._activeSegmentId = id;
    this._segmentEnd = end;
    this._audio.currentTime = start;
    this._audio.play().catch(() => {});
    this._updateActiveSegment();
    this._setStatus(`Playing ${label}`);
    this.emit('vk-segment-play', { id, start, end });
  }

  _parseSegments() {
    try {
      const parsed = JSON.parse(this.getAttribute('segments') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _setStatus(text) {
    const live = this._shadow.querySelector('.sr-only');
    if (live) live.textContent = text;
  }

  _updateActiveSegment() {
    this._shadow.querySelectorAll('.segment-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === this._activeSegmentId);
    });
  }

  _onTimeUpdate = () => {
    if (this._segmentEnd == null || !this._audio) return;
    if (this._audio.currentTime >= this._segmentEnd) {
      this._audio.pause();
      this._audio.currentTime = this._segmentEnd;
      this._segmentEnd = null;
      this._activeSegmentId = null;
      this._updateActiveSegment();
      this._setStatus('Segment finished');
    }
  };

  _onPlay = () => {
    this.emit('vk-play');
    this._setStatus('Playing');
  };

  _onPause = () => {
    this.emit('vk-pause');
    if (this._segmentEnd == null) {
      this._activeSegmentId = null;
      this._updateActiveSegment();
    }
    this._setStatus('Paused');
  };

  _bindAudio() {
    if (!this._audio || this._audioBound) return;
    this._audioBound = true;
    this._audio.addEventListener('timeupdate', this._onTimeUpdate);
    this._audio.addEventListener('play', this._onPlay);
    this._audio.addEventListener('pause', this._onPause);
  }

  _unbindAudio() {
    if (!this._audio || !this._audioBound) return;
    this._audio.removeEventListener('timeupdate', this._onTimeUpdate);
    this._audio.removeEventListener('play', this._onPlay);
    this._audio.removeEventListener('pause', this._onPause);
    this._audioBound = false;
  }

  render() {
    this._unbindAudio();

    const src = this.src;
    const label = this.label;
    const segments = this._parseSegments();

    const segmentBtns = segments.map((seg) => {
      const id = seg.id ?? `${seg.start}-${seg.end}`;
      const start = seg.start ?? 0;
      const end = seg.end ?? start;
      const segLabel = seg.label ?? id;
      const range = `${formatTime(start)} – ${formatTime(end)}`;
      const active = id === this._activeSegmentId ? ' active' : '';

      return `<button type="button" class="segment-btn${active}" data-id="${escapeHtml(id)}"
        data-start="${escapeHtml(start)}" data-end="${escapeHtml(end)}" data-label="${escapeHtml(segLabel)}">
        <span class="segment-icon"><vk-icon name="play" size="14" aria-hidden="true"></vk-icon></span>
        <span class="segment-label">${escapeHtml(segLabel)}</span>
        <span class="segment-time">${escapeHtml(range)}</span>
      </button>`;
    }).join('');

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${label ? `<div class="header" part="header">${escapeHtml(label)}</div>` : ''}
      <div class="player-wrap" part="player">
        <audio controls preload="metadata"${src ? ` src="${escapeHtml(src)}"` : ''}></audio>
      </div>
      <div class="segments" part="segments">${segmentBtns}</div>
      <div class="sr-only" aria-live="polite" aria-atomic="true"></div>
    `;

    this._audio = this._shadow.querySelector('audio');
    this._bindAudio();
  }
}

VkAudio.define();
