/**
 * Sync html[data-vk-bp-*] from --vk-breakpoint-* tokens.
 * Load synchronously after slopkit-ui.css so @media rules can use data attributes
 * (CSS variables are not reliable inside @media / @container in all engines).
 */
(function syncVkBreakpoints() {
  const root = document.documentElement;
  const read = (token, fallback) =>
    getComputedStyle(root).getPropertyValue(token).trim() || fallback;
  const below = (token, fallback) =>
    window.matchMedia(`(max-width: ${read(token, fallback)})`).matches;

  function apply() {
    root.toggleAttribute('data-vk-bp-xs', below('--vk-breakpoint-xs', '480px'));
    root.toggleAttribute('data-vk-bp-sm', below('--vk-breakpoint-sm', '640px'));
    root.toggleAttribute('data-vk-bp-md', below('--vk-breakpoint-md', '768px'));
    root.toggleAttribute('data-vk-bp-sidebar', below('--vk-breakpoint-sidebar', '880px'));
  }

  const media = [
    ['--vk-breakpoint-xs', '480px'],
    ['--vk-breakpoint-sm', '640px'],
    ['--vk-breakpoint-md', '768px'],
    ['--vk-breakpoint-sidebar', '880px'],
  ].map(([token, fallback]) => window.matchMedia(`(max-width: ${read(token, fallback)})`));

  apply();
  media.forEach((mq) => mq.addEventListener('change', apply));
  window.__vkSyncBreakpoints = apply;
})();
