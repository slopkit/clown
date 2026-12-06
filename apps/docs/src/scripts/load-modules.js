/**
 * Load library modules through the page's importmap (`@slopkit/` → the ui
 * origin). Elements name the modules their components need in
 * `data-vk-modules` (comma-separated paths): with `data-vk-eager` they load
 * after the first contentful paint, otherwise when the element comes near the viewport,
 * so a long page does not fetch every component before it shows anything.
 *
 * Plain JS so the home page can inline it (no extra request in the chain
 * before its components load); the docs pages import it from docs.ts.
 */

/** @param {string[]} paths */
export const loadModules = (paths) => Promise.all(paths.map((path) => import(/* @vite-ignore */ `@slopkit/${path}`)));

/**
 * Resolves once the page has shown its first content, so the stylesheet and
 * fonts are not sharing the network with component modules before that.
 * Gives up waiting after 300 ms (a hidden tab never paints).
 */
export const afterPaint = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 300);
    try {
      new PerformanceObserver((list, observer) => {
        if (!list.getEntriesByName('first-contentful-paint').length) return;
        observer.disconnect();
        setTimeout(resolve);
      }).observe({ type: 'paint', buffered: true });
    } catch {
      resolve();
    }
  });

/** @param {Element} el */
const modulesOf = (el) => (el.getAttribute('data-vk-modules') || '').split(',').filter(Boolean);

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      loadModules(modulesOf(entry.target));
    }
  },
  { rootMargin: '25% 0px' },
);

const elements = [...document.querySelectorAll('[data-vk-modules]')];
afterPaint().then(() => {
  for (const el of elements) {
    if (el.hasAttribute('data-vk-eager')) loadModules(modulesOf(el));
    else observer.observe(el);
  }
});
