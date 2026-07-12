/*
 * Synchronous, dependency-free theme boot.
 *
 * Linked as a classic <script> in <head> (NOT a module), so it runs before
 * first paint and prevents the flash of the default theme (FOUC) when
 * navigating between pages with a non-default global theme active.
 *
 * It mirrors what the shared site header persists:
 *   - localStorage['vk-color-mode']        → light | dark | auto
 *   - localStorage['vk-global-theme-css']  → the resolved override CSS
 *
 * The module-level `applyGlobalTheme()` later reuses the same
 * <style data-vk-theme-override> element, so this is idempotent.
 *
 * The custom-element upgrade "blink" is handled separately by render-blocking
 * the component bundle (see each page's <head>) plus cross-document View
 * Transitions (`@view-transition` in slopkit-ui.css) — no JS cloak needed.
 *
 * It also adds `.vk-preload` to <html> synchronously, which zeroes all motion
 * tokens (see slopkit-ui.css) so no transition or animation fires while the page
 * is first rendering — element transitions would otherwise flash as the theme
 * settles. The class is removed after the first painted frame, restoring motion
 * for interaction.
 */
(function () {
  var root = document.documentElement;

  root.classList.add('vk-preload');
  var motionRestored = false;
  function restoreMotion() {
    if (motionRestored) return;
    motionRestored = true;
    root.classList.remove('vk-preload');
  }
  // Re-enable motion only after the first painted frame.
  function afterPaint() {
    requestAnimationFrame(function () { requestAnimationFrame(restoreMotion); });
  }
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', afterPaint);
  } else {
    afterPaint();
  }
  window.addEventListener('load', restoreMotion);
  setTimeout(restoreMotion, 2000);

  try {
    // The theme editor's preview iframe is driven via postMessage — never let
    // the global theme bleed into it.
    if (location.search.indexOf('theme-preview') !== -1) return;

    var mode = localStorage.getItem('vk-color-mode') || 'auto';
    if (mode === 'light' || mode === 'dark') {
      root.setAttribute('data-vk-theme', mode);
    }

    var css = localStorage.getItem('vk-global-theme-css');
    if (css) {
      var el = document.createElement('style');
      el.setAttribute('data-vk-theme-override', '');
      el.textContent = css;
      (document.head || root).appendChild(el);
    }
  } catch (e) {
    /* localStorage unavailable — fall back to default theme */
  }
})();
