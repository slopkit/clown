/**
 * Light-DOM styles for components that enhance author markup they do not own
 * (e.g. an `<input>` inside a slotted `<label>`, or `<tr>` rows of a slotted
 * `<table>`): `::slotted()` only reaches direct children, so these rules are
 * adopted once into the host's root (document or enclosing shadow root).
 * Keep selectors scoped under the component tag and wrapped in `:where()` so
 * author styles still win.
 */

const sheets = new Map();
const adopted = new WeakMap();

export function adoptLightStyles(host, key, cssText) {
  const root = host.getRootNode();
  if (!root || !('adoptedStyleSheets' in root)) return;
  let keys = adopted.get(root);
  if (!keys) adopted.set(root, (keys = new Set()));
  if (keys.has(key)) return;
  let sheet = sheets.get(key);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(cssText);
    sheets.set(key, sheet);
  }
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  keys.add(key);
}
