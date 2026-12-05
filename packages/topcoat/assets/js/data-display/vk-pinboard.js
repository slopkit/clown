import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const DEFAULT_TONES = ['yellow', 'green', 'blue', 'pink', 'orange', 'purple'];

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
  }

  .board {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
    gap: var(--vk-spacing-lg);
    padding: var(--vk-spacing-lg);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    background-color: var(--vk-color-surface-sunken);
    background-image:
      radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--vk-color-text) 7%, transparent) 1px, transparent 0);
    background-size: 18px 18px;
    box-shadow: var(--vk-shadow-inner);
  }

  .note {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 7rem;
    padding: var(--vk-spacing-md) var(--vk-spacing-md) var(--vk-spacing-lg);
    border-radius: var(--vk-radius-md);
    border: 1px solid var(--note-border, var(--vk-color-border));
    background: var(--note-bg, var(--vk-color-surface));
    color: var(--note-text, var(--vk-color-text));
    font-size: var(--vk-font-size-sm);
    line-height: 1.5;
    box-shadow:
      0 1px 0 color-mix(in srgb, var(--vk-color-text) 6%, transparent),
      var(--vk-shadow-sm);
    transform: rotate(var(--rot, 0deg));
    transition:
      transform var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
    overflow: visible;
  }

  .note::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 0.35rem;
    border-radius: var(--vk-radius-md) var(--vk-radius-md) 0 0;
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--note-accent, var(--vk-color-border)) 28%, transparent),
      transparent
    );
    pointer-events: none;
  }

  .pin {
    position: absolute;
    top: -0.45rem;
    left: 50%;
    z-index: 1;
    width: 0.65rem;
    height: 0.65rem;
    margin-left: -0.325rem;
    border-radius: var(--vk-radius-full);
    background: radial-gradient(
      circle at 32% 28%,
      color-mix(in srgb, #fff 85%, var(--vk-color-danger)) 0%,
      var(--vk-color-danger) 52%,
      color-mix(in srgb, var(--vk-color-danger) 70%, #000 12%) 100%
    );
    box-shadow:
      0 1px 2px color-mix(in srgb, var(--vk-color-text) 22%, transparent),
      inset 0 -1px 1px color-mix(in srgb, #000 18%, transparent);
    pointer-events: none;
  }

  .pin::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0.18rem;
    height: 0.18rem;
    margin: -0.09rem 0 0 -0.09rem;
    border-radius: var(--vk-radius-full);
    background: color-mix(in srgb, #fff 55%, transparent);
  }

  .note-body {
    position: relative;
    z-index: 0;
    margin-top: var(--vk-spacing-xs);
    color: var(--note-text, var(--vk-color-text-secondary));
    word-break: break-word;
  }

  .note:hover {
    transform: rotate(0deg) translateY(-3px);
    box-shadow:
      0 1px 0 color-mix(in srgb, var(--vk-color-text) 6%, transparent),
      var(--vk-shadow-md);
  }

  .note[data-tone="yellow"] {
    --note-bg: var(--vk-color-warning-light);
    --note-text: var(--vk-color-text);
    --note-border: color-mix(in srgb, var(--vk-color-warning) 24%, transparent);
    --note-accent: var(--vk-color-warning);
  }
  .note[data-tone="green"] {
    --note-bg: var(--vk-color-success-light);
    --note-text: var(--vk-color-text);
    --note-border: color-mix(in srgb, var(--vk-color-success) 24%, transparent);
    --note-accent: var(--vk-color-success);
  }
  .note[data-tone="blue"] {
    --note-bg: var(--vk-color-info-light);
    --note-text: var(--vk-color-text);
    --note-border: color-mix(in srgb, var(--vk-color-info) 24%, transparent);
    --note-accent: var(--vk-color-info);
  }
  .note[data-tone="pink"] {
    --note-bg: var(--vk-color-danger-light);
    --note-text: var(--vk-color-text);
    --note-border: color-mix(in srgb, var(--vk-color-danger) 22%, transparent);
    --note-accent: var(--vk-color-danger);
  }
  .note[data-tone="orange"] {
    --note-bg: color-mix(in srgb, var(--vk-color-warning-light) 62%, var(--vk-color-danger-light));
    --note-text: var(--vk-color-text);
    --note-border: color-mix(in srgb, var(--vk-color-warning) 28%, transparent);
    --note-accent: var(--vk-color-warning);
  }
  .note[data-tone="purple"] {
    --note-bg: var(--vk-color-primary-light);
    --note-text: var(--vk-color-text);
    --note-border: color-mix(in srgb, var(--vk-color-primary) 22%, transparent);
    --note-accent: var(--vk-color-primary);
  }

  @media (prefers-reduced-motion: reduce) {
    .note {
      transform: none;
      transition: box-shadow var(--vk-transition-fast);
    }
    .note:hover { transform: translateY(-2px); }
  }
`;

function resolveTone(color, index) {
  if (color) {
    const key = String(color).toLowerCase();
    if (DEFAULT_TONES.includes(key)) return { tone: key, custom: null };
    if (/^#|rgb|hsl|var\(/i.test(String(color))) {
      return {
        tone: null,
        custom: {
          bg: color,
          text: 'var(--vk-color-text)',
          border: 'var(--vk-color-border)',
          accent: 'var(--vk-color-border-strong)',
        },
      };
    }
  }
  return { tone: DEFAULT_TONES[index % DEFAULT_TONES.length], custom: null };
}

/**
 * @vk-component
 * Sticky-note board for brainstorming. Theme-aware note colors with pin accents.
 * @category data-display
 * @attr notes string - JSON array of { text, color?, rotate? }. color: yellow|green|blue|pink|orange|purple or any CSS color.
 * @slot default - Main content
 * @example <vk-pinboard notes='[{"text":"Idea one"},{"text":"Idea two"}]'></vk-pinboard>
 */
export class VkPinboard extends VkBase {
  static tag = 'vk-pinboard';
  static observedAttributes = ['notes'];

  _parseNotes() {
    try { return JSON.parse(this.getAttribute('notes') || '[]'); } catch { return []; }
  }

  render() {
    const notes = this._parseNotes();
    const body = notes.length
      ? notes.map((n, i) => {
        const { tone, custom } = resolveTone(n.color, i);
        const rot = n.rotate ?? `${((i % 5) - 2) * 1.2}deg`;
        const text = escapeHtml(n.text ?? n.content ?? '');
        const toneAttr = tone ? ` data-tone="${tone}"` : '';
        const customStyle = custom
          ? ` style="--note-bg:${escapeHtml(String(custom.bg))};--note-text:${custom.text};--note-border:${custom.border};--note-accent:${custom.accent};--rot:${escapeHtml(String(rot))}"`
          : ` style="--rot:${escapeHtml(String(rot))}"`;
        return `<div class="note"${toneAttr}${customStyle} part="note"><span class="pin" aria-hidden="true"></span><div class="note-body">${text}</div></div>`;
      }).join('')
      : '<slot></slot>';

    this._shadow.innerHTML = `<style>${styles}</style><div class="board" part="board">${body}</div>`;
  }
}

VkPinboard.define();
