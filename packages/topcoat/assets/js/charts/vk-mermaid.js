import { VkBase } from '@slopkit/core/vk-base.js';
import { loadBeautifulMermaid } from '@slopkit/core/vk-mermaid-loader.js';
import { watchWhenVisible, hasVisibleSize } from '@slopkit/core/vk-visible-resize.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--vk-font-family);
    color: var(--vk-color-text);
  }

  .frame {
    width: 100%;
    overflow-x: auto;
    border-radius: var(--vk-radius-lg);
    border: 1px solid var(--vk-color-border);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
  }

  .diagram {
    display: flex;
    justify-content: center;
    padding: var(--vk-spacing-md);
    min-height: 4rem;
  }

  .diagram :is(svg) {
    display: block;
    max-width: 100%;
    height: auto;
  }

  .ascii {
    margin: 0;
    padding: var(--vk-spacing-md);
    overflow-x: auto;
    font-family: var(--vk-font-mono);
    font-size: var(--vk-font-size-sm);
    line-height: 1.35;
    white-space: pre;
    color: var(--vk-color-text);
    background: var(--vk-color-surface-sunken);
  }

  .loading,
  .error {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 6rem;
    padding: var(--vk-spacing-md);
    text-align: center;
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-muted);
  }

  .error {
    color: var(--vk-color-danger);
    white-space: pre-wrap;
  }
`;

function normalizeSource(src) {
  let text = String(src)
    .replace(/\r\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .trim();

  // beautiful-mermaid requires newline-separated statements; accept compact one-liners.
  if (!text.includes('\n') && text.includes(';')) {
    const headerRe = /^(graph|flowchart|sequenceDiagram|stateDiagram(?:-v2)?|classDiagram|erDiagram|xychart-beta)\b/i;
    const parts = text.split(/;\s*/).map((p) => p.trim()).filter(Boolean);
    if (parts.length > 1 && headerRe.test(parts[0])) {
      text = parts.join('\n');
    }
  }

  return text;
}

function readSource(el) {
  const slotText = el.textContent.trim();
  const raw = el.getAttribute('content') ?? slotText;
  return raw ? normalizeSource(raw) : '';
}

/**
 * @vk-component
 * Mermaid diagrams rendered with Craft's beautiful-mermaid library.
 * @category charts
 * @attr content string - Mermaid diagram source
 * @attr theme string values=auto|zinc-light|zinc-dark|tokyo-night|tokyo-night-storm|tokyo-night-light|catppuccin-mocha|catppuccin-latte|nord|nord-light|dracula|github-light|github-dark|solarized-light|solarized-dark|one-dark default=auto - Built-in theme or auto (SlopKit UI tokens)
 * @attr mode string values=svg|ascii default=svg
 * @attr plain boolean - ASCII mode: use plain ASCII box drawing instead of Unicode
 * @attr interactive boolean - Enable hover tooltips on XY charts
 * @slot default - Mermaid source when content attribute is omitted
 * @example <vk-mermaid content="graph TD&#10;  A[Start] --> B{Decision}&#10;  B -->|Yes| C[Done]&#10;  B -->|No| D[Retry]"></vk-mermaid>
 */
export class VkMermaid extends VkBase {
  static tag = 'vk-mermaid';
  static observedAttributes = ['content', 'theme', 'mode', 'plain', 'interactive'];

  /** @type {boolean} */
  _ready = false;

  /** @type {Promise<void>|null} */
  _loadJob = null;

  /** @type {(() => void)|null} */
  _unwatchVisible = null;

  get theme() { return this.getAttribute('theme') || 'auto'; }
  set theme(v) { this.setAttribute('theme', v); }

  get mode() { return this.getAttribute('mode') || 'svg'; }
  set mode(v) { this.setAttribute('mode', v); }

  get plain() { return this.hasAttribute('plain'); }
  set plain(v) { this.toggleAttribute('plain', Boolean(v)); }

  get interactive() { return this.hasAttribute('interactive'); }
  set interactive(v) { this.toggleAttribute('interactive', Boolean(v)); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (this._ready) this._paint();
  }

  connectedCallback() {
    super.connectedCallback();
    this._unwatchVisible?.();
    this._unwatchVisible = watchWhenVisible(this, () => this._onVisible());
    this._onVisible();

    this._onThemeChanged = () => {
      if (this._ready && this.theme !== 'auto') this._paint();
    };
    document.addEventListener('vk-theme-changed', this._onThemeChanged);
  }

  disconnectedCallback() {
    this._unwatchVisible?.();
    this._unwatchVisible = null;
    document.removeEventListener('vk-theme-changed', this._onThemeChanged);
    this._ready = false;
    this._loadJob = null;
  }

  _onVisible() {
    if (!this.isConnected || !hasVisibleSize(this)) return;
    this._ensureLibrary();
  }

  _ensureLibrary() {
    if (this._loadJob) return this._loadJob;
    this._loadJob = this._doLoad().finally(() => {
      this._loadJob = null;
    });
    return this._loadJob;
  }

  async _doLoad() {
    const mount = this.$('.diagram-mount');
    if (!mount) return;

    mount.innerHTML = '<div class="loading" role="status">Loading diagram\u2026</div>';

    try {
      await loadBeautifulMermaid();
      if (!this.isConnected) return;
      this._ready = true;
      this._paint();
    } catch {
      this._showError('Unable to load diagram renderer');
    }
  }

  _themeOptions(THEMES) {
    if (this.theme === 'auto') {
      return {
        bg: 'var(--vk-color-surface)',
        fg: 'var(--vk-color-text)',
        accent: 'var(--vk-color-primary)',
        muted: 'var(--vk-color-text-muted)',
        line: 'var(--vk-color-border)',
        border: 'var(--vk-color-border-strong)',
        surface: 'var(--vk-color-surface-sunken)',
        transparent: true,
        ...(this.interactive ? { interactive: true } : {}),
      };
    }

    const preset = THEMES?.[this.theme];
    if (preset) {
      return {
        ...preset,
        transparent: true,
        ...(this.interactive ? { interactive: true } : {}),
      };
    }

    return {
      bg: 'var(--vk-color-surface)',
      fg: 'var(--vk-color-text)',
      accent: 'var(--vk-color-primary)',
      transparent: true,
      ...(this.interactive ? { interactive: true } : {}),
    };
  }

  _paint() {
    const mount = this.$('.diagram-mount');
    if (!mount) return;

    const source = readSource(this);
    if (!source) {
      mount.innerHTML = '<div class="loading" role="status">No diagram source</div>';
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', 'Empty Mermaid diagram');
      return;
    }

    loadBeautifulMermaid()
      .then(({ renderMermaidSVG, renderMermaidASCII, THEMES }) => {
        if (!this.isConnected) return;

        try {
          if (this.mode === 'ascii') {
            const ascii = renderMermaidASCII(source, {
              useAscii: this.plain,
              colorMode: 'none',
            });
            mount.innerHTML = `<pre class="ascii" part="ascii">${ascii}</pre>`;
            this.setAttribute('role', 'img');
            this.setAttribute('aria-label', 'Mermaid diagram (ASCII)');
            return;
          }

          const svg = renderMermaidSVG(source, this._themeOptions(THEMES));
          mount.innerHTML = `<div class="diagram" part="diagram">${svg}</div>`;
          this.setAttribute('role', 'img');
          this.setAttribute('aria-label', 'Mermaid diagram');
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          this._showError(message);
        }
      })
      .catch(() => {
        this._showError('Unable to load diagram renderer');
      });
  }

  _showError(message) {
    const mount = this.$('.diagram-mount');
    if (mount) {
      mount.innerHTML = `<div class="error" role="alert">${message}</div>`;
    }
    this.setAttribute('role', 'img');
    this.setAttribute('aria-label', `Diagram error: ${message}`);
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="frame" part="frame">
        <div class="diagram-mount">
          <div class="loading" role="status">Loading diagram\u2026</div>
        </div>
      </div>
    `;
  }
}

VkMermaid.define();
