export class VkBase extends HTMLElement {
  static tag = 'vk-unknown';
  static observedAttributes = [];
  /** Extra `attachShadow` options (e.g. `{ delegatesFocus: true }`). */
  static shadowOptions = {};

  /**
   * Subclasses: add a `@vk-component` doc block immediately before `export class`.
   * See `core/parse-component-docs.js` for the format. Skill markdown is generated from it.
   */
  static define() {
    if (!customElements.get(this.tag)) {
      customElements.define(this.tag, this);
    }
  }

  constructor() {
    super();
    this._bound = {};
    this._shadow = this.attachShadow({ ...this.constructor.shadowOptions, mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {}

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this.render();
  }

  render() {
    this._shadow.innerHTML = '';
  }

  emit(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, {
      bubbles: true,
      composed: true,
      detail
    }));
  }

  $(sel) {
    return this._shadow.querySelector(sel);
  }

  $$(sel) {
    return this._shadow.querySelectorAll(sel);
  }
}
