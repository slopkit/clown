/**
 * Client side of the component reference. Components come from the library
 * through the page's importmap (`@slopkit/` → the ui origin), so the docs use
 * exactly the modules another site would.
 */
import { demoInits } from './demo-inits.ts';
import { afterPaint, loadModules } from './load-modules.js';

const RECENTS_KEY = 'clown-docs-recents';
const MAX_RECENTS = 6;

type Palette = HTMLElement & { open: boolean };
type PaletteItem = { value: string; label: string; hint?: string };

const load = (spec: string) => import(/* @vite-ignore */ spec);

function readRecents(): PaletteItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENTS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENTS) : [];
  } catch {
    return [];
  }
}

function writeRecents(items: PaletteItem[]) {
  try {
    localStorage.setItem(RECENTS_KEY, JSON.stringify(items.slice(0, MAX_RECENTS)));
  } catch {
    /* storage blocked */
  }
}

function findItem(palette: HTMLElement, value: string): PaletteItem | undefined {
  const groups = JSON.parse(palette.getAttribute('options') || '[]') as { items: PaletteItem[] }[];
  return groups.flatMap((g) => g.items).find((i) => i.value === value);
}

function initSearch() {
  const palette = document.querySelector<Palette>('[data-docs-palette]');
  if (!palette) return;
  const kbd = document.querySelector('[data-docs-kbd]');
  if (kbd && /Mac|iPhone|iPad/.test(navigator.platform)) kbd.textContent = '⌘K';

  // Remember the component on this page, so it is offered first next time.
  const here = findItem(palette, location.pathname);
  if (here) writeRecents([here, ...readRecents().filter((r) => r.value !== here.value)]);

  // The palette is only needed once someone searches: load it then, or when
  // the pointer or focus reaches the search button.
  let ready: Promise<unknown> | undefined;
  const define = () =>
    (ready ??= load('@slopkit/navigation/vk-command-palette.js').then(() => customElements.whenDefined('vk-command-palette')));
  const open = async () => {
    await define();
    palette.setAttribute('recents', JSON.stringify(readRecents()));
    palette.open = true;
  };
  const button = document.querySelector('[data-docs-search]');
  button?.addEventListener('click', open);
  button?.addEventListener('pointerenter', define, { once: true });
  button?.addEventListener('focus', define, { once: true });
  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
    if ((e.target as Element | null)?.closest?.('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
    open();
  });
  palette.addEventListener('vk-select', (e) => {
    const value = String((e as CustomEvent).detail?.value ?? '');
    if (value.startsWith('/docs/')) location.href = value;
  });
}

function initNav() {
  // On a phone the component list folds above the page.
  const nav = document.querySelector<HTMLDetailsElement>('[data-docs-nav]');
  if (!nav) return;
  const narrow = matchMedia('(max-width: 60rem)');
  const sync = () => (nav.open = !narrow.matches);
  sync();
  narrow.addEventListener('change', sync);
}

/** Send the page's resolved theme into demo iframes, which load the library defaults. */
async function initFrames(frames: HTMLIFrameElement[]) {
  if (!frames.length) return;
  const [{ captureCurrentTheme }, { getTheme }] = await Promise.all([
    load('@slopkit/core/vk-theme-editor.js'),
    load('@slopkit/core/vk-theme.js'),
  ]);
  const send = (frame: HTMLIFrameElement) =>
    frame.contentWindow?.postMessage(
      { type: 'vk-docs-theme', theme: getTheme(), overrides: captureCurrentTheme() },
      '*',
    );
  for (const frame of frames) frame.addEventListener('load', () => send(frame));
  addEventListener('message', (e) => {
    if (e.data?.type !== 'vk-docs-demo-ready') return;
    const frame = frames.find((f) => f.contentWindow === e.source);
    if (frame) send(frame);
  });
  frames.forEach(send);
}

/** Keep the HTML example in step with the selected demo variant. */
function initExample(demo: HTMLElement) {
  const code = document.querySelector('[data-docs-example]');
  const examples = JSON.parse(demo.dataset.examples || '[]') as string[];
  const tabs = demo.querySelector('vk-tabs');
  if (!code || examples.length < 2 || !tabs) return;
  tabs.addEventListener('vk-change', (e) => {
    const index = Number((e as CustomEvent).detail?.index ?? 0);
    code.setAttribute('code', examples[index] ?? examples[0]);
  });
}

export async function initDocs() {
  initNav();
  initSearch();
  const root = document.querySelector<HTMLElement>('[data-docs-modules]');
  const modules = (root?.dataset.docsModules || '').split(',').filter(Boolean);
  // Fonts and the stylesheet get the network first; the demo follows.
  await afterPaint();
  await loadModules(modules);

  const demo = document.querySelector<HTMLElement>('[data-docs-demo]');
  if (!demo) return;
  const init = demo.dataset.init;
  if (init && demoInits[init]) demoInits[init](demo);
  initExample(demo);
  initFrames([...demo.querySelectorAll('iframe')]);
}
