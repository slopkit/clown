/**
 * Single icons, for components that need two or three of them: importing
 * `vk-icon` would add its whole set (5 kB). The drawings are Lucide's (ISC).
 */
export const CHECK = '<path d="M20 6L9 17l-5-5"/>';
export const CHEVRON_DOWN = '<path d="M6 9l6 6 6-6"/>';
export const CHEVRON_UP = '<path d="M18 15l-6-6-6 6"/>';
export const EXTERNAL = '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>';
export const FIT = '<path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7"/>';
export const MINUS = '<path d="M5 12h14"/>';
export const MONITOR = '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>';
export const PHONE = '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>';
export const PLUS = '<path d="M12 5v14M5 12h14"/>';
export const RELOAD = '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5"/>';
export const TABLET = '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/>';

/** What a mark on a `vk-time-bar` can show. */
export const MARKS = {
  branch: '<path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  list: '<path d="M3 17l2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  terminal: '<path d="M4 17l6-6-6-6M12 19h8"/>',
  video: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18M17 7.5h4M17 16.5h4"/>',
};

/** @param {string} paths @param {number} [size] */
export const lineIcon = (paths, size = 16) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
