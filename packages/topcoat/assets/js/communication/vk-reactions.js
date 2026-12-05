import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
  }
  :host([hidden]) { display: none; }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vk-spacing-xs);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
    height: 1.5rem;
    padding: 0 0.5rem;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-sm);
    background: transparent;
    color: var(--vk-color-text-secondary);
    font-family: var(--vk-font-mono);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium);
    line-height: 1;
    white-space: nowrap;
  }

  li.mine {
    border-color: color-mix(in srgb, var(--vk-color-primary) 55%, var(--vk-color-border));
    background: var(--vk-color-primary-subtle);
    color: var(--vk-color-text);
  }

  .key {
    font-family: var(--vk-font-family);
    font-size: 0.875rem;
    line-height: 1;
  }
  .key img {
    display: block;
    width: 1rem;
    height: 1rem;
    object-fit: contain;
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
`;

/** Text alternative for a reaction key: its text, or the alt of a custom-emoji <img>. */
function keyLabel(el) {
  const img = el.querySelector('img');
  const text = el.textContent.trim();
  if (text) return text;
  return img?.getAttribute('alt') || img?.getAttribute('title') || '';
}

/*
 * Reaction source markup (server-rendered, readable without JS):
 *   <vk-reactions>
 *     <span data-count="3" data-mine title="kuba, devlin and you">👍</span>
 *     <span data-count="1"><img src="/emoji/blobcat.png" alt=":blobcat:"></span>
 *   </vk-reactions>
 * The element reads its children and renders read-only chips; without JS the
 * stylesheet shows each child with its count (`slopkit-ui.css`).
 */

/**
 * @vk-component
 * Read-only reaction chips (emoji + count) under a chat message or post; each child element is one reaction: its text (or a custom-emoji img alt) is the key, data-count the count, data-mine marks that the viewer reacted, title lists who.
 * @category communication
 * @attr label string default=Reactions - Accessible name of the reaction list
 * @slot default - One element per reaction, e.g. `<span data-count="3" data-mine title="kuba, devlin and you">👍</span>`; custom emoji as `<span data-count="1"><img src="…" alt=":blobcat:"></span>`
 * @example <vk-reactions><span data-count="3" data-mine>👍</span><span data-count="2">👀</span><span data-count="1">🎉</span></vk-reactions>
 */
export class VkReactions extends VkBase {
  static tag = 'vk-reactions';
  static observedAttributes = ['label'];

  connectedCallback() {
    super.connectedCallback();
    if (!this._mo) {
      this._mo = new MutationObserver(() => this.render());
    }
    this._mo.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['data-count', 'data-mine', 'title', 'alt', 'src'],
    });
  }

  disconnectedCallback() {
    this._mo?.disconnect();
  }

  /** @returns {{ key: string, html: string, count: number, mine: boolean, title: string }[]} */
  get reactions() {
    return [...this.children].map((el) => {
      const img = el.querySelector('img');
      const count = Number.parseInt(el.getAttribute('data-count') || '1', 10) || 0;
      return {
        key: keyLabel(el),
        html: img
          ? `<img src="${escapeHtml(img.getAttribute('src') || '')}" alt="">`
          : escapeHtml(el.textContent.trim()),
        count,
        mine: el.hasAttribute('data-mine'),
        title: el.getAttribute('title') || '',
      };
    }).filter((r) => r.key || r.html);
  }

  render() {
    const items = this.reactions;
    const label = this.getAttribute('label') || 'Reactions';
    const chips = items.map((r) => {
      const sr = `${r.count} ${r.count === 1 ? 'reaction' : 'reactions'} with ${r.key}` +
        `${r.mine ? ', including yours' : ''}${r.title ? ` (${r.title})` : ''}`;
      const title = r.title ? ` title="${escapeHtml(r.title)}"` : '';
      return `<li class="${r.mine ? 'mine' : ''}" part="reaction${r.mine ? ' reaction-mine' : ''}">` +
        `<span class="key" aria-hidden="true"${title}>${r.html}</span>` +
        `<span aria-hidden="true">${r.count}</span>` +
        `<span class="sr-only">${escapeHtml(sr)}</span></li>`;
    }).join('');
    this.hidden = items.length === 0;
    this._shadow.innerHTML = `<style>${styles}</style>` +
      `<ul part="list" aria-label="${escapeHtml(label)}">${chips}</ul>`;
  }
}

VkReactions.define();
