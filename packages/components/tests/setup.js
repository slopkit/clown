// jsdom has ElementInternals without the form-associated half. The controls
// under test wrap native inputs, which jsdom does implement, so no-ops do.
if (typeof ElementInternals !== 'undefined') {
  for (const method of ['setFormValue', 'setValidity']) {
    ElementInternals.prototype[method] ??= () => {};
  }
}
