/**
 * Shared plumbing for vk-* form controls.
 *
 * Two modes per control:
 *
 * 1. Slotted native control (primary path for server-rendered forms):
 *      <vk-input label="Email"><input name="email" type="email" autocomplete="email"></vk-input>
 *    The native element stays in light DOM, so the form posts it without JS
 *    and password managers / autofill see it. The component styles it via
 *    ::slotted() and wires a light-DOM <label for> and hint (aria-describedby).
 *
 * 2. No slotted control: the component renders its own control in Shadow DOM
 *    and is form-associated (ElementInternals): name/value, validity,
 *    reset and state restore.
 */

let uid = 0;

/** Attributes forwarded from the host to the shadow control (form-associated mode). */
export const TEXT_CONTROL_ATTRS = [
  'name', 'autocomplete', 'minlength', 'maxlength', 'pattern', 'inputmode',
  'autofocus', 'readonly', 'min', 'max', 'step', 'spellcheck', 'enterkeyhint',
];

export function nextId(prefix) {
  return `${prefix}-${++uid}`;
}

/** Direct light-DOM child matching `selector` (the slotted native control). */
export function nativeChild(host, selector) {
  for (const el of host.children) {
    if (el.matches(selector) && !el.hasAttribute('data-vk-gen')) return el;
  }
  return null;
}

export function ensureId(el, prefix) {
  if (!el.id) el.id = nextId(prefix);
  return el.id;
}

/** Shadow-side attribute string for forwarded attributes present on the host. */
export function forwardedAttrs(host, names, escape) {
  return names
    .filter((n) => host.hasAttribute(n))
    .map((n) => {
      const v = host.getAttribute(n);
      return v === '' ? n : `${n}="${escape(v)}"`;
    })
    .join(' ');
}

function generated(host, slot, tag) {
  let el = host.querySelector(`:scope > [data-vk-gen="${slot}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute('data-vk-gen', slot);
    el.slot = slot;
    host.append(el);
  }
  return el;
}

function dropGenerated(host, slot) {
  host.querySelector(`:scope > [data-vk-gen="${slot}"]`)?.remove();
}

/**
 * Wire label + hint/error for a slotted native control without moving it.
 * - An author `<label>` child wins over the `label` attribute; it gets
 *   `slot="label"` and `for` pointing at the control.
 * - Otherwise a generated light-DOM `<label for>` carries the attribute text.
 * - The hint (or non-empty `error` message) is a light-DOM element referenced
 *   by `aria-describedby`, merged with any ids the author set.
 * - `error` present → `aria-invalid="true"`.
 */
export function wireNativeField(host, control, prefix) {
  const id = ensureId(control, prefix);

  const authorLabel = [...host.children].find(
    (el) => el.tagName === 'LABEL' && !el.hasAttribute('data-vk-gen'),
  );
  const labelText = host.getAttribute('label') || '';
  if (authorLabel) {
    dropGenerated(host, 'label');
    authorLabel.slot = 'label';
    authorLabel.htmlFor = id;
  } else if (labelText) {
    const label = generated(host, 'label', 'label');
    label.htmlFor = id;
    label.textContent = labelText;
  } else {
    dropGenerated(host, 'label');
  }

  const errorAttr = host.getAttribute('error');
  const hasError = errorAttr !== null;
  const message = (hasError && errorAttr) || host.getAttribute('hint') || '';
  if (control.__vkDescribedBy === undefined) {
    control.__vkDescribedBy = control.getAttribute('aria-describedby') || '';
  }
  const ids = control.__vkDescribedBy ? control.__vkDescribedBy.split(/\s+/) : [];
  if (message) {
    const hint = generated(host, 'hint', 'div');
    hint.id = `${id}-hint`;
    hint.textContent = message;
    if (hasError) hint.setAttribute('role', 'alert');
    else hint.removeAttribute('role');
    ids.push(hint.id);
  } else {
    dropGenerated(host, 'hint');
  }
  if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
  else control.removeAttribute('aria-describedby');

  if (hasError) control.setAttribute('aria-invalid', 'true');
  else if (control.getAttribute('aria-invalid') === 'true' && control.__vkInvalidSet) control.removeAttribute('aria-invalid');
  control.__vkInvalidSet = hasError;

  // Host `disabled` / `required` are conveniences that flow down; the native
  // control's own attributes are the source of truth otherwise.
  if (host.hasAttribute('disabled')) control.disabled = true;
  else if (control.disabled) host.toggleAttribute('disabled', true);
  if (host.hasAttribute('required')) control.required = true;
}

/** Remove generated label/hint nodes (when leaving slotted mode). */
export function unwireNativeField(host) {
  dropGenerated(host, 'label');
  dropGenerated(host, 'hint');
}

/** Copy a native ValidityState into ElementInternals. */
export function mirrorValidity(internals, control) {
  if (!internals || !control) return;
  const v = control.validity;
  if (v.valid) {
    internals.setValidity({});
    return;
  }
  internals.setValidity({
    valueMissing: v.valueMissing,
    typeMismatch: v.typeMismatch,
    patternMismatch: v.patternMismatch,
    tooLong: v.tooLong,
    tooShort: v.tooShort,
    rangeUnderflow: v.rangeUnderflow,
    rangeOverflow: v.rangeOverflow,
    stepMismatch: v.stepMismatch,
    badInput: v.badInput,
    customError: v.customError,
  }, control.validationMessage || 'Invalid value', control);
}

/**
 * @typedef {object} FormMembers What FormAssociated adds, as on a native control.
 * @property {HTMLFormElement | null} form
 * @property {string} name
 * @property {ValidityState | undefined} validity
 * @property {string} validationMessage
 * @property {boolean} willValidate
 * @property {Iterable<Node>} labels
 * @property {() => boolean} checkValidity
 * @property {() => boolean} reportValidity
 * @property {(message: string) => void} setCustomValidity
 */

/**
 * Mixin adding the standard form-associated API surface on top of
 * `this._internals` (set by the subclass constructor).
 *
 * @type {(Base: typeof import('@slopkit/core/vk-base.js').VkBase) => {
 *   new (): import('@slopkit/core/vk-base.js').VkBase & FormMembers,
 *   tag: string, observedAttributes: string[], shadowOptions: {}, formAssociated: boolean, define(): void,
 * }}
 */
export const FormAssociated = (Base) => class extends Base {
  static formAssociated = true;

  constructor() {
    super();
    this._internals = this.attachInternals?.() ?? null;
  }

  get form() { return this._native?.form ?? this._internals?.form ?? null; }
  get name() { return this._native?.name ?? this.getAttribute('name') ?? ''; }
  set name(v) { this.setAttribute('name', v); }
  get validity() { return this._native?.validity ?? this._internals?.validity; }
  get validationMessage() { return this._native?.validationMessage ?? this._internals?.validationMessage ?? ''; }
  get willValidate() { return this._native?.willValidate ?? this._internals?.willValidate ?? false; }
  get labels() { return this._native?.labels ?? this._internals?.labels ?? []; }
  checkValidity() { return this._native ? this._native.checkValidity() : (this._internals?.checkValidity() ?? true); }
  reportValidity() { return this._native ? this._native.reportValidity() : (this._internals?.reportValidity() ?? true); }
  setCustomValidity(msg) {
    if (this._native) this._native.setCustomValidity(msg);
    else this._customValidity = msg || '';
    this._updateFormState?.();
  }

  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
    if (!this._native) this.render();
  }

  /** Watch the default slot so a native control added after upgrade switches mode. */
  _watchSlot() {
    this._shadow.addEventListener('slotchange', () => {
      const next = this._findNative();
      if (next !== this._native) this._setNative(next);
    });
  }

  _setNative(control) {
    const prev = this._native;
    this._native = control;
    if (prev && !control) unwireNativeField(this);
    this._internals?.setFormValue(null);
    this._internals?.setValidity({});
    this.render();
    this._updateFormState?.();
  }
};

/**
 * Enter in a shadow input has no form owner, so the browser's implicit
 * submission never runs. Mimic it: click the form's default (first) submit
 * button so `submitter` and its name/value are right, else requestSubmit().
 */
export function implicitSubmit(form) {
  if (!form) return;
  const submit = [...form.elements].find((el) => (el.type === 'submit' || el.type === 'image') && el.form === form);
  if (submit) {
    if (!submit.disabled) submit.click();
    return;
  }
  form.requestSubmit?.();
}

/** Same shape the browser and the mail server will accept, minus the exotic cases. */
export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Trap field for forms open to anyone: people never see or reach it, and
 * password managers are told to skip it, so a filled one means a bot. Clipped
 * rather than `display: none`, which bots check for.
 */
export const trapFieldHtml = `
  <div class="trap" aria-hidden="true">
    <label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"
      data-1p-ignore data-lpignore="true" data-bwignore data-protonpass-ignore="true" data-form-type="other"></label>
  </div>
`;
export const trapFieldStyles = `
  .trap { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; pointer-events: none; }
`;
