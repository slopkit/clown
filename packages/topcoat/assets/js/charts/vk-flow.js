import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { whoHtml } from '@slopkit/core/vk-face.js';
import { layout } from '@slopkit/core/vk-flow-layout.js';
import { CHECK, FIT, MINUS, PLUS, lineIcon } from '@slopkit/core/vk-line-icons.js';

const LARGE = { w: 156, h: 52, gapMain: 44, gapCross: 20 };
const SMALL = { w: 120, h: 48, gapMain: 34, gapCross: 12, loop: 48 };
/** Below this scale the 12px text could not be read, so it scrolls instead. */
const LEAST = 0.92;

const styles = `
  :host {
    --_ground: var(--vk-flow-ground, var(--vk-color-surface));
    --_active: var(--vk-state-active, var(--vk-color-text-secondary));
    --_active-text: var(--vk-state-active-text, var(--vk-color-surface));
    --_queued: var(--vk-state-queued, var(--vk-color-warning));
    --_queued-soft: var(--vk-state-queued-soft, var(--vk-color-warning-light));
    --_waiting: var(--vk-state-waiting, var(--vk-color-primary));
    --_waiting-text: var(--vk-state-waiting-text, var(--vk-color-on-primary));
    display: block; position: relative; box-sizing: border-box; height: 20rem; min-height: 7.5rem; overflow: hidden;
    color: var(--vk-color-text); font-family: var(--vk-font-family); font-size: 0.875rem; line-height: 1.5;
  }
  :host([hidden]) { display: none; }
  *, *::before, *::after { box-sizing: border-box; }
  button { font: inherit; color: inherit; border: 0; padding: 0; background: none; cursor: pointer; }
  svg { display: block; flex: none; }
  :focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  .area { position: absolute; inset: 0; overflow: hidden; touch-action: pan-y; cursor: grab; }
  .area.moved { touch-action: none; }
  .area:active { cursor: grabbing; }
  .world { position: absolute; left: 0; top: 0; margin: 0; padding: 0; transform-origin: 0 0; }
  .lines { position: absolute; left: 0; top: 0; overflow: visible; color: var(--vk-color-border-strong); }
  .line { fill: none; stroke: currentColor; stroke-width: 1.5; }
  .line.todo { stroke: var(--vk-color-border); }
  .line.back { stroke-dasharray: 4 4; }
  .label { position: absolute; transform: translate(-50%, -50%); background: var(--_ground); padding: 0 6px; font-size: 12px; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--vk-color-text-secondary); }
  .down .label { width: max-content; max-width: 48px; padding: 0; line-height: 1.2; text-align: center; white-space: normal; }
  .node { position: absolute; display: flex; align-items: center; gap: 10px; padding: 0 10px; border: 1px solid var(--vk-color-border-strong); border-radius: var(--vk-radius-md); background: var(--_ground); text-align: left; }
  .small .node { padding: 0 8px; gap: 8px; }
  .node > span { min-width: 0; }
  .node b { display: block; font-weight: 600; line-height: 1.2; }
  .node small { display: block; font-size: 12px; line-height: 1.3; white-space: nowrap; color: var(--vk-color-text-muted); }
  .node.todo { border-color: var(--vk-color-border); }
  .node.skipped { border-style: dashed; border-color: var(--vk-color-border); }
  .node.todo b, .node.skipped b { font-weight: 500; }
  .node.skipped b { color: var(--vk-color-text-muted); }
  .node.done { background: var(--vk-color-surface-alt); border-color: var(--vk-color-border); }
  .node.active { background: var(--_active); border-color: var(--_active); color: var(--_active-text); }
  .node.waiting { background: var(--_waiting); border-color: var(--_waiting); color: var(--_waiting-text); }
  .node.active small, .node.waiting small { color: inherit; }
  .node.queued { border-color: var(--_queued); background: repeating-linear-gradient(135deg, var(--_queued-soft) 0 5px, var(--_ground) 5px 10px); }
  .node.queued > span { background: var(--_ground); padding: 2px 4px; }
  .node[aria-pressed="true"] { outline: 2px solid var(--vk-color-text); outline-offset: 2px; }
  button.node:hover { border-color: var(--vk-color-text); }
  .check { width: 24px; display: grid; place-items: center; color: var(--vk-color-text-secondary); flex: none; }
  .controls { position: absolute; right: 8px; top: 8px; display: flex; background: var(--_ground); border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-sm); }
  .controls.down { flex-direction: column; }
  .controls button { display: inline-grid; place-items: center; width: 32px; height: 32px; color: var(--vk-color-text-secondary); }
  .controls button:hover:not(:disabled) { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  .controls button:disabled { cursor: default; opacity: 0.5; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  [hidden] { display: none !important; }
  @media (pointer: coarse) { .controls button { width: 40px; height: 40px; } }
`;

const WORDS = { done: 'Done', active: 'Working', waiting: 'Waits for you', queued: 'In a queue', todo: 'Not started', skipped: 'Skipped' };
const json = (text) => { try { return JSON.parse(text || '[]'); } catch { return []; } };

/**
 * @vk-component
 * The steps of a process as a graph with the state of each one, for pipelines and workflows. It lays the steps out itself, left to right or top to bottom, whichever keeps the text readable. Drag to move, ctrl or cmd with the wheel or a pinch to zoom. `nodes` and `edges` are also properties that take arrays.
 * @category charts
 * @attr nodes string - JSON [{ id, name, state: done|active|waiting|queued|todo|skipped, detail, short, who: { name, face, picture } }]. `detail` is the second line, by default the state in words; `short` replaces it where there is little room. `face` is a seed for a generated agent face. A node without a state is drawn plain
 * @attr edges string - JSON [{ from, to, label, short, back }]. `back` returns to an earlier step and is drawn dashed around the outside; `short` replaces the label where there is little room
 * @attr controls boolean - Buttons to zoom and to fit
 * @attr selectable boolean - Nodes are buttons
 * @attr selected string - Id of the selected node
 * @attr grow boolean - Take the height the steps need instead of filling a box
 * @attr label string default=Steps - Accessible name
 * @event vk-select - { id: string }
 * @example <vk-flow grow nodes='[{"id":"build","name":"Build","state":"done"},{"id":"test","name":"Test","state":"active"},{"id":"land","name":"Land","state":"todo"}]' edges='[{"from":"build","to":"test"},{"from":"test","to":"build","back":true,"label":"again"},{"from":"test","to":"land"}]'></vk-flow>
 */
export class VkFlow extends VkBase {
  static tag = 'vk-flow';
  static observedAttributes = ['nodes', 'edges', 'controls', 'selectable', 'selected', 'grow', 'label'];

  constructor() {
    super();
    this._nodes = [];
    this._edges = [];
    /** Where the reader moved it to, or null while it fits by itself. @type {{ x: number, y: number, k: number } | null} */
    this._view = null;
    this._box = { w: 0, h: 0 };
    this._shape = '';
    this._plan = { nodes: [], lines: [], width: 1, height: 1 };
    this._small = false;
    this._across = true;
    this._points = new Map();
    this._dragged = false;
    this._queued = false;
    this._drawn = '';
    this._grew = false;
    this._observer = null;
  }

  /** @returns {{ id: string, name: string, state?: string, detail?: string, short?: string, who?: { name: string, face?: string, picture?: string } }[]} */
  get nodes() { return this._nodes; }
  set nodes(v) { this._nodes = v ?? []; this._later(); }

  /** @returns {{ from: string, to: string, label?: string, short?: string, back?: boolean }[]} */
  get edges() { return this._edges; }
  set edges(v) { this._edges = v ?? []; this._later(); }

  get controls() { return this.hasAttribute('controls'); }
  set controls(v) { this.toggleAttribute('controls', Boolean(v)); }

  get selectable() { return this.hasAttribute('selectable'); }
  set selectable(v) { this.toggleAttribute('selectable', Boolean(v)); }

  get selected() { return this.getAttribute('selected') || ''; }
  set selected(v) { if (v) this.setAttribute('selected', v); else this.removeAttribute('selected'); }

  get grow() { return this.hasAttribute('grow'); }
  set grow(v) { this.toggleAttribute('grow', Boolean(v)); }

  /** Show all of it again. */
  fit() { this._view = null; this._later(); }

  connectedCallback() {
    super.connectedCallback();
    this._observer = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      if (w === this._box.w && h === this._box.h) return;
      this._box = { w, h };
      this._view = null;
      this._later();
    });
    this._observer.observe(this);
    this._draw();
  }

  disconnectedCallback() {
    this._observer?.disconnect();
    this._points.clear();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'nodes' || name === 'edges') this[name] = json(newVal);
    else this._later();
  }

  /** Several properties set at once are one drawing. */
  _later() {
    if (this._queued || !this.isConnected) return;
    this._queued = true;
    queueMicrotask(() => { this._queued = false; if (this.isConnected) this._draw(); });
  }

  /** The arrangement whose text stays readable: across, and otherwise down. */
  _arrange() {
    const { w, h } = this._box;
    const grow = this.grow;
    for (const [across, size] of [[true, LARGE], [true, SMALL], [false, LARGE], [false, SMALL]]) {
      const plan = layout(this._nodes, this._edges, across, size);
      this._plan = plan;
      this._small = size === SMALL;
      this._across = across;
      const wide = (w - 32) / plan.width >= LEAST;
      const high = grow || !across || (h - 32) / plan.height >= LEAST;
      // A tall narrow box is for steps from top to bottom, also where they would fit across.
      if (wide && high && !(across && !grow && h > w * 1.2)) break;
    }
    if (grow) this.style.height = `${Math.round(this._plan.height * this._scale + 48 + this._under)}px`;
    else if (this._grew) this.style.height = '';
    this._grew = grow;
  }

  get _scale() {
    const { w, h } = this._box;
    return Math.min(1.15, Math.max(LEAST, Math.min((w - 16) / this._plan.width, this.grow ? 9 : (h - 32) / this._plan.height)));
  }
  /** Room above for the buttons, where a node would lie under them. */
  get _under() {
    const { w } = this._box;
    return this.controls && this.grow && this._across && (w + this._plan.width * this._scale) / 2 > w - 148 ? 32 : 0;
  }
  get _fitted() {
    const { w, h } = this._box;
    const k = this._scale;
    return { k, x: Math.max(8, (w - this._plan.width * k) / 2), y: Math.max(16, (h - this._plan.height * k + this._under) / 2) };
  }

  _local(e) { const r = this.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  _zoom(factor, at = { x: this._box.w / 2, y: this._box.h / 2 }) {
    const v = this._view ?? this._fitted;
    const k = Math.min(2.5, Math.max(0.3, v.k * factor));
    this._view = { k, x: at.x - ((at.x - v.x) / v.k) * k, y: at.y - ((at.y - v.y) / v.k) * k };
    this._place();
  }
  _pan(dx, dy) {
    const v = this._view ?? this._fitted;
    this._view = { ...v, x: v.x + dx, y: v.y + dy };
    this._place();
  }

  _onWheel(e) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      this._zoom(Math.exp(-e.deltaY * 0.004), this._local(e));
      return;
    }
    // The page around it scrolls as usual until somebody zooms in.
    const k = this._scale;
    if (!this._view && (this.grow || (this._plan.height * k <= this._box.h && this._plan.width * k <= this._box.w))) return;
    e.preventDefault();
    if (e.shiftKey && !e.deltaX) this._pan(-e.deltaY, 0);
    else this._pan(-e.deltaX, -e.deltaY);
  }

  _onMove(e) {
    const was = this._points.get(e.pointerId);
    if (!was) return;
    const is = this._local(e);
    if (!this._dragged) {
      if (Math.hypot(is.x - was.x, is.y - was.y) < 4) return;
      this._dragged = true;
      this.$('.area').setPointerCapture(e.pointerId);
    }
    if (this._points.size === 2) {
      const [, other] = [...this._points].find(([id]) => id !== e.pointerId);
      const factor = Math.hypot(is.x - other.x, is.y - other.y) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y));
      this._zoom(factor, { x: (is.x + other.x) / 2, y: (is.y + other.y) / 2 });
    } else {
      this._pan(is.x - was.x, is.y - was.y);
    }
    this._points.set(e.pointerId, is);
  }

  _nodeHtml(placed) {
    const node = this._nodes.find((n) => n.id === placed.id);
    const size = this._small ? SMALL : LARGE;
    const state = node.state && WORDS[node.state] ? node.state : '';
    const words = (this._small && node.short) || (node.detail ?? WORDS[state] ?? '');
    const picture = node.who ? whoHtml(node.who, this._small ? 22 : 28) : state === 'done' ? `<span class="check">${lineIcon(CHECK, 18)}</span>` : '';
    const attrs = `class="node ${state}" part="node ${state}" data-id="${escapeHtml(node.id)}" style="left:${placed.x}px;top:${placed.y}px;width:${size.w}px;height:${size.h}px"`;
    const body = `${picture}<span><b>${escapeHtml(node.name)}</b>${words ? `<small>${escapeHtml(words)}</small>` : ''}</span>`;
    return this.selectable
      ? `<button type="button" ${attrs} aria-pressed="${this.selected === node.id}">${body}</button>`
      : `<div role="listitem" ${attrs}>${body}</div>`;
  }

  _worldHtml() {
    const { lines, nodes, width, height } = this._plan;
    const todo = new Set(this._nodes.filter((n) => n.state === 'todo').map((n) => n.id));
    const paths = lines.map(({ edge, path }) => `<path class="line${edge.back ? ' back' : todo.has(edge.from) ? ' todo' : ''}" d="${path}" marker-end="url(#tip)"/>`).join('');
    const labels = lines.filter((l) => l.edge.label).map((l) => `<span class="label" style="left:${l.label.x}px;top:${l.label.y}px">${escapeHtml((this._small && l.edge.short) || l.edge.label)}</span>`).join('');
    return `<svg class="lines" width="${width}" height="${height}" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1 7 4 1 7" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>${paths}</svg>${labels}<div role="${this.selectable ? 'group' : 'list'}" aria-label="${escapeHtml(this.getAttribute('label') || 'Steps')}">${nodes.map((n) => this._nodeHtml(n)).join('')}</div>`;
  }

  /** Move what is drawn, without drawing it again. */
  _place() {
    const v = this._view ?? this._fitted;
    this.$('.world').style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.k})`;
    this.$('.area').classList.toggle('moved', this._view !== null);
    this.$('.fit').disabled = this._view === null;
  }

  _draw() {
    const world = this.$('.world');
    if (!world) return;
    const shape = JSON.stringify([this._nodes.map((n) => n.id), this._edges.map((e) => [e.from, e.to, Boolean(e.back)])]);
    if (shape !== this._shape) this._view = null;
    this._shape = shape;
    this._arrange();
    world.classList.toggle('small', this._small);
    world.classList.toggle('down', !this._across);
    world.style.width = `${this._plan.width}px`;
    world.style.height = `${this._plan.height}px`;
    const html = this._worldHtml();
    if (html !== this._drawn) {
      const focused = this._shadow.activeElement?.dataset.id;
      world.innerHTML = html;
      this._drawn = html;
      if (focused !== undefined) [...world.querySelectorAll('.node')].find((n) => n.dataset.id === focused)?.focus({ preventScroll: true });
    }
    const controls = this.$('.controls');
    controls.hidden = !this.controls;
    controls.classList.toggle('down', !this._across);
    this._place();
  }

  render() {
    if (this.$('.area')) return;
    const button = (name, label, icon) => `<button type="button" class="${name}" aria-label="${label}" title="${label}">${lineIcon(icon)}</button>`;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="area" part="area"><div class="world"></div></div>
      <div class="controls" part="controls">${button('out', 'Zoom out', MINUS)}${button('in', 'Zoom in', PLUS)}${button('fit', 'Fit', FIT)}</div>
    `;
    const area = this.$('.area');
    area.addEventListener('wheel', (e) => this._onWheel(e), { passive: false });
    area.addEventListener('pointerdown', (e) => { this._points.set(e.pointerId, this._local(e)); this._dragged = false; });
    area.addEventListener('pointermove', (e) => this._onMove(e));
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) area.addEventListener(type, (e) => this._points.delete(e.pointerId));
    area.addEventListener('click', (e) => {
      const node = e.target.closest('button.node');
      if (!node || this._dragged) return;
      this.selected = node.dataset.id;
      this.emit('vk-select', { id: node.dataset.id });
    });
    this.$('.out').addEventListener('click', () => this._zoom(0.8));
    this.$('.in').addEventListener('click', () => this._zoom(1.25));
    this.$('.fit').addEventListener('click', () => this.fit());
  }
}

VkFlow.define();
