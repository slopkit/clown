/**
 * True when an element has laid-out width and height (not just min-height).
 * @param {HTMLElement} el
 */
export function hasVisibleSize(el) {
  const { width, height } = el.getBoundingClientRect();
  return width > 0 && height > 0;
}

/**
 * Notify when an element becomes visible (e.g. after a tab switch).
 * Leaflet/ECharts need a resize once their host has non-zero dimensions.
 * @param {HTMLElement} el
 * @param {() => void} onVisible
 * @returns {() => void} cleanup
 */
export function watchWhenVisible(el, onVisible) {
  const notify = () => {
    if (hasVisibleSize(el)) {
      requestAnimationFrame(onVisible);
    }
  };

  const tabs = el.closest('vk-tabs');
  tabs?.addEventListener('vk-change', notify);

  const io = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) notify();
  }, { threshold: 0.01 });
  io.observe(el);

  const ro = new ResizeObserver(() => notify());
  ro.observe(el);

  return () => {
    tabs?.removeEventListener('vk-change', notify);
    io.disconnect();
    ro.disconnect();
  };
}
