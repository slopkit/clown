/** Bundled ESM — jsdelivr dist/index.js leaves bare elkjs/entities imports that fail in browsers. */
const MERMAID_SRC = 'https://esm.sh/beautiful-mermaid@1.1.3';

/** @type {Promise<typeof import('beautiful-mermaid')>|null} */
let mermaidPromise = null;

/** Load beautiful-mermaid once (Craft Agents diagram renderer). */
export function loadBeautifulMermaid() {
  if (mermaidPromise) return mermaidPromise;

  mermaidPromise = import(/* webpackIgnore: true */ /* @vite-ignore */ MERMAID_SRC).catch((err) => {
    mermaidPromise = null;
    throw err;
  });

  return mermaidPromise;
}
