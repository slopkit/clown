import {
  DOC_CATEGORIES,
  getCategory,
  getComponent,
  getComponentCount,
} from './docs-data.js';
import { ensureComponent, ensureDocsShell } from './docs-loader.js';
import { getTheme } from '../core/vk-theme.js';
import {
  applyGlobalTheme,
  getGlobalPalette,
  paletteToTheme,
} from '../core/vk-site-chrome.js';
import { matchBreakpoint, VK_BREAKPOINT_ATTRS, watchBreakpointAttributes } from '../core/vk-utils.js';

const $ = (sel, root = document) => root.querySelector(sel);

function parseRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [category, component] = hash.split('/').filter(Boolean);
  return { category: category || null, component: component || null };
}

function navigate(category, component) {
  if (!category) location.hash = '#/';
  else if (!component) location.hash = `#/${category}`;
  else location.hash = `#/${category}/${component}`;
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Format compact HTML examples for the code panel. */
function splitAttributes(attrString) {
  const attrs = [];
  let i = 0;
  const s = attrString.trim();
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i += 1;
    if (i >= s.length) break;

    const nameStart = i;
    while (i < s.length && s[i] !== '=' && !/\s/.test(s[i])) i += 1;
    const name = s.slice(nameStart, i);
    if (i >= s.length || s[i] !== '=') {
      attrs.push(name);
      continue;
    }
    i += 1;
    const quote = s[i];
    if (quote === '"' || quote === "'") {
      i += 1;
      const valStart = i;
      while (i < s.length && s[i] !== quote) i += 1;
      attrs.push(`${name}=${quote}${s.slice(valStart, i)}${quote}`);
      i += 1;
    } else {
      const valStart = i;
      while (i < s.length && !/\s/.test(s[i])) i += 1;
      attrs.push(`${name}=${s.slice(valStart, i)}`);
    }
  }
  return attrs;
}

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function readTag(src, start) {
  let i = start + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '>') return { end: i, raw: src.slice(start + 1, i) };
    if (ch === '"' || ch === "'") {
      i += 1;
      while (i < src.length && src[i] !== ch) i += 1;
      if (i < src.length) i += 1;
      continue;
    }
    i += 1;
  }
  return null;
}

function formatOpenTag(name, attrString, selfClosing, depth) {
  const pad = '  '.repeat(depth);
  const attrPad = '  '.repeat(depth + 1);
  const attrs = attrString ? splitAttributes(attrString) : [];
  const oneLine = `<${name}${attrs.length ? ` ${attrs.join(' ')}` : ''}${selfClosing ? ' />' : '>'}`;

  if (!attrs.length || (attrs.length <= 2 && oneLine.length <= 88)) {
    return `${pad}${oneLine}`;
  }

  const lines = [`${pad}<${name}`];
  for (const attr of attrs) lines.push(`${attrPad}${attr}`);
  lines.push(`${pad}${selfClosing ? '/>' : '>'}`);
  return lines.join('\n');
}

function prettifyExample(html) {
  const src = String(html).trim();
  if (!src.includes('<')) return src;

  const out = [];
  let depth = 0;
  let i = 0;

  while (i < src.length) {
    if (src[i] !== '<') {
      const next = src.indexOf('<', i);
      const text = (next === -1 ? src.slice(i) : src.slice(i, next)).trim();
      i = next === -1 ? src.length : next;
      if (text) out.push(`${'  '.repeat(depth)}${text}`);
      continue;
    }

    const tag = readTag(src, i);
    if (!tag) break;
    i = tag.end + 1;

    if (tag.raw.startsWith('!')) {
      out.push(`${'  '.repeat(depth)}<!--${tag.raw.slice(2).trim()}-->`);
      continue;
    }

    if (tag.raw.startsWith('/')) {
      depth = Math.max(0, depth - 1);
      out.push(`${'  '.repeat(depth)}</${tag.raw.slice(1).trim()}>`);
      continue;
    }

    const selfClosing = tag.raw.trimEnd().endsWith('/');
    const body = selfClosing ? tag.raw.slice(0, -1).trim() : tag.raw.trim();
    const sp = body.search(/\s/);
    const name = sp === -1 ? body : body.slice(0, sp);
    const attrs = sp === -1 ? '' : body.slice(sp + 1);

    out.push(formatOpenTag(name, attrs, selfClosing, depth));
    if (!selfClosing && !VOID_TAGS.has(name.toLowerCase())) depth += 1;
  }

  return out.join('\n');
}

/** @param {{ modulePath?: string, moduleDir?: string, tag: string }} comp */
function renderImportExample(comp) {
  const dir = comp.moduleDir || 'forms';
  const path = comp.modulePath || `${dir}/${comp.tag}.js`;
  const dirLabel = dir.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return [
    '// All components',
    "import '@slopkit/vk-all.js';",
    '',
    `// ${dirLabel} category`,
    `import '@slopkit/${dir}.js';`,
    '',
    '// This component only',
    `import '@slopkit/${path}';`,
  ].join('\n');
}

/* ------------------------------------------------------------------ *
 * Demo initializers
 * ------------------------------------------------------------------ */

const demoInits = {
  form(container) {
    const form = container.querySelector('#docsForm');
    const toast = container.querySelector('#docsFormToast');
    form?.addEventListener('vk-submit', () => {
      toast?.show('Form submitted', { variant: 'success' });
    });
  },
  toast(container) {
    const toast = container.querySelector('#docsToast');
    if (!toast) return;
    window.docsToast = toast;
    container.querySelectorAll('.docs-toast-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        toast.show(`${btn.dataset.variant} toast`, { variant: btn.dataset.variant });
      });
    });
  },
  modal(container) {
    const open = container.querySelector('#docsModalOpen');
    const modal = container.querySelector('#docsModal');
    const close = container.querySelector('#docsModalClose');
    open?.addEventListener('click', () => { if (modal) modal.open = true; });
    close?.addEventListener('click', () => { if (modal) modal.open = false; });
  },
  confirm(container) {
    container.querySelectorAll('vk-confirm').forEach((dlg) => {
      const pane = dlg.closest('.docs-demo-pane') || container;
      const open = pane.querySelector('vk-button');
      const status = pane.querySelector('[id$="ConfirmStatus"]');
      open?.addEventListener('click', () => { dlg.open = true; });
      dlg.addEventListener('vk-confirm', () => {
        if (status) status.textContent = 'Confirmed';
      });
      dlg.addEventListener('vk-cancel', () => {
        if (status) status.textContent = 'Cancelled';
      });
    });
  },
  formDialog(container) {
    const open = container.querySelector('#docsFormDialogOpen');
    const dlg = container.querySelector('#docsFormDialog');
    const status = container.querySelector('#docsFormDialogStatus');
    open?.addEventListener('click', () => { if (dlg) dlg.open = true; });
    dlg?.addEventListener('vk-submit', (e) => {
      if (status) status.textContent = `Saved: ${e.detail.data?.name ?? 'OK'}`;
      dlg.submitting = true;
      window.setTimeout(() => {
        dlg.submitting = false;
        dlg.open = false;
      }, 700);
    });
    dlg?.addEventListener('vk-cancel', () => {
      if (status) status.textContent = 'Cancelled';
    });
  },
  lightbox(container) {
    const open = container.querySelector('#docsLightboxOpen');
    const lb = container.querySelector('#docsLightbox');
    open?.addEventListener('click', () => { if (lb) lb.open = true; });
  },
  commandPalette(container) {
    [
      { open: '#docsPaletteOpen', palette: '#docsPalette', status: '#docsPaletteStatus' },
      { open: '#docsCmdOpen', palette: '#docsCmdPalette', status: '#docsCmdStatus' },
    ].forEach(({ open, palette, status }) => {
      const openBtn = container.querySelector(open);
      const el = container.querySelector(palette);
      const statusEl = container.querySelector(status);
      if (!el) return;
      if (el.hasAttribute('open')) requestAnimationFrame(() => { el.open = false; });
      openBtn?.addEventListener('click', () => { el.open = true; });
      el.addEventListener('vk-select', (e) => {
        if (statusEl) {
          statusEl.textContent = `Selected: ${e.detail.item?.label ?? e.detail.value}`;
        }
      });
    });
  },
  combobox(container) {
    const inlineRemote = container.querySelector('#docsComboboxInlineRemote');
    if (inlineRemote) {
      const all = JSON.parse(inlineRemote.getAttribute('options') || '[]');
      inlineRemote.addEventListener('vk-search', (e) => {
        const q = e.detail.value.trim().toLowerCase();
        inlineRemote.setAttribute('loading', '');
        window.setTimeout(() => {
          inlineRemote.setAttribute('options', JSON.stringify(all.filter((o) => `${o.meta} ${o.label}`.toLowerCase().includes(q))));
          inlineRemote.removeAttribute('loading');
        }, 300);
      });
    }
    const remote = container.querySelector('#docsComboboxRemote');
    if (!remote) return;
    const status = container.querySelector('#docsComboboxRemoteStatus');
    const users = [
      { value: 'alex', label: 'Alex Morgan', hint: 'Engineering', initials: 'AM' },
      { value: 'jordan', label: 'Jordan Lee', hint: 'Design', initials: 'JL' },
      { value: 'sam', label: 'Sam Rivera', hint: 'Product', initials: 'SR' },
      { value: 'taylor', label: 'Taylor Kim', hint: 'Marketing', initials: 'TK' },
      { value: 'riley', label: 'Riley Chen', hint: 'Support', initials: 'RC' },
      { value: 'ada', label: 'Ada Lovelace', hint: 'Engineering', initials: 'AL' },
      { value: 'grace', label: 'Grace Hopper', hint: 'Research', initials: 'GH' },
    ];
    remote.addEventListener('vk-search', (e) => {
      const q = e.detail.value.trim().toLowerCase();
      if (q.length < 2) {
        remote.setAttribute('options', '[]');
        remote.removeAttribute('loading');
        if (status) status.textContent = 'Type at least 2 characters to search remotely.';
        return;
      }
      remote.setAttribute('loading', '');
      if (status) status.textContent = 'Searching…';
      window.setTimeout(() => {
        const results = users.filter((u) =>
          u.label.toLowerCase().includes(q) || u.hint.toLowerCase().includes(q),
        );
        remote.setAttribute('options', JSON.stringify(results));
        remote.removeAttribute('loading');
        if (status) status.textContent = results.length
          ? `${results.length} result${results.length === 1 ? '' : 's'}`
          : 'No matches';
      }, 450);
    });
    remote.addEventListener('vk-change', (e) => {
      if (status && e.detail.option) status.textContent = `Selected ${e.detail.option.label}`;
    });
  },
  drawer(container) {
    [
      ['#docsDrawerOpen', '#docsDrawer'],
      ['#docsDrawerLeftOpen', '#docsDrawerLeft'],
    ].forEach(([btnSel, drawerSel]) => {
      container.querySelector(btnSel)?.addEventListener('click', () => {
        const drawer = container.querySelector(drawerSel);
        if (drawer) drawer.open = true;
      });
    });
  },
  resizeHandle(container) {
    const bindHorizontal = () => {
      const root = container.querySelector('#docsResizeDemo');
      const panel = container.querySelector('#docsResizeLeft');
      const handle = container.querySelector('#docsResizeHandle');
      if (!root || !panel || !handle) return;
      handle.addEventListener('vk-resize', (e) => {
        const delta = e.detail?.delta ?? 0;
        const max = root.clientWidth * 0.75;
        const next = Math.min(max, Math.max(80, panel.offsetWidth + delta));
        panel.style.width = `${next}px`;
      });
    };
    const bindVertical = () => {
      const root = container.querySelector('#docsResizeVertDemo');
      const panel = container.querySelector('#docsResizeTop');
      const handle = container.querySelector('#docsResizeVertHandle');
      if (!root || !panel || !handle) return;
      handle.addEventListener('vk-resize', (e) => {
        const delta = e.detail?.delta ?? 0;
        const max = root.clientHeight * 0.75;
        const next = Math.min(max, Math.max(48, panel.offsetHeight + delta));
        panel.style.height = `${next}px`;
      });
    };
    bindHorizontal();
    bindVertical();
  },
  popover(container) {
    const target = container.querySelector('#docsPopoverTarget');
    if (target) {
      for (const side of ['Top', 'Bottom', 'Left', 'Right']) {
        const pop = container.querySelector(`#docsPopover${side}`);
        if (!pop) continue;
        pop.removeAttribute('anchor-offset-x');
        pop.removeAttribute('anchor-offset-y');
        pop.removeAttribute('anchor-x');
        pop.removeAttribute('anchor-y');
        pop.removeAttribute('anchor-rect');
        pop.anchorElement = target;
        pop.placement = side.toLowerCase();
        pop.open = true;
      }
    }

    const map = container.querySelector('#docsPopoverMap');
    const pop = container.querySelector('#docsPopoverAnchor');
    if (!map || !pop) return;
    map.addEventListener('click', (e) => {
      const rect = map.getBoundingClientRect();
      pop.removeAttribute('anchor-x');
      pop.removeAttribute('anchor-y');
      pop.removeAttribute('anchor-rect');
      pop.anchorElement = map;
      pop.setAttribute('anchor-offset-x', String(e.clientX - rect.left));
      pop.setAttribute('anchor-offset-y', String(e.clientY - rect.top));
      pop.open = true;
      pop.emit('vk-open');
    });
    container.querySelector('#docsPopoverCancel')?.addEventListener('click', () => {
      pop.open = false;
      pop.emit('vk-close');
    });
  },
  chat(container) {
    container.querySelectorAll('vk-chat-history').forEach((chat) => {
      chat.addEventListener('vk-send', (e) => {
        const bubble = document.createElement('vk-chat-bubble');
        bubble.setAttribute('side', 'right');
        bubble.setAttribute('time', new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        bubble.textContent = e.detail.text;
        chat.appendChild(bubble);
        chat.scrollToBottom?.();
      });
    });
  },
};

function getActiveThemeOverrides() {
  // Resolve the persisted global palette (preset or saved theme) so demo
  // iframes mirror the site-wide theme. Empty maps clear any prior override.
  return paletteToTheme(getGlobalPalette()) || { light: {}, dark: {} };
}

function syncDemoIframeTheme(iframe) {
  try {
    iframe.contentWindow?.postMessage({
      type: 'vk-docs-theme',
      theme: getTheme(),
      overrides: getActiveThemeOverrides(),
    }, '*');
  } catch { /* ignore */ }
}

function syncAllDemoIframes() {
  document.querySelectorAll('.docs-demo-iframe').forEach(syncDemoIframeTheme);
}

function exampleHtmlForSection(comp, section) {
  if (section?.example) return section.example;
  const html = section?.html ?? '';
  if (html && !/^<!--\s*Full-page demo:/i.test(html.trim())) return html;
  return comp.example || comp.demo || '';
}

function getDemoSections(comp) {
  if (comp.iframeDemo) {
    return [{ label: '', html: comp.example || comp.demo || '' }];
  }
  if (comp.variantDemos?.length) return comp.variantDemos;
  return [{ label: '', html: comp.demo || comp.example || '' }];
}

function setExampleMarkup(html) {
  const el = $('#docsExample');
  if (!el) return;
  el.setAttribute('code', prettifyExample(html));
}

/** @param {{ modulePath?: string, moduleDir?: string, tag: string }} comp */
function mountExample(comp) {
  const mount = $('#docsExampleMount');
  if (!mount) return;

  const tabs = document.createElement('vk-tabs');
  tabs.setAttribute('labels', 'HTML,Import');

  const htmlPane = document.createElement('div');
  htmlPane.className = 'docs-example-pane';
  const htmlCode = document.createElement('vk-source-code');
  htmlCode.id = 'docsExample';
  htmlCode.setAttribute('lang', 'html');
  htmlCode.setAttribute('linenumbers', '');
  htmlCode.setAttribute('wrap', '');
  htmlPane.appendChild(htmlCode);

  const importPane = document.createElement('div');
  importPane.className = 'docs-example-pane';
  const note = document.createElement('p');
  note.className = 'docs-example-note';
  note.innerHTML = 'Pick one import below. Requires an importmap and <code>slopkit-ui.css</code> — see <a href="#/" data-nav>Overview</a>.';
  const importCode = document.createElement('vk-source-code');
  importCode.id = 'docsImport';
  importCode.setAttribute('lang', 'javascript');
  importCode.setAttribute('linenumbers', '');
  importCode.setAttribute('wrap', '');
  importCode.setAttribute('code', renderImportExample(comp));
  importPane.append(note, importCode);

  tabs.append(htmlPane, importPane);
  mount.replaceChildren(tabs);
}

function wireExampleSync(container, sections, comp) {
  const tabs = container.querySelector('vk-tabs');
  const pick = (index) => {
    const section = sections[index] ?? sections[0];
    return section ? exampleHtmlForSection(comp, section) : comp.example || comp.demo || '';
  };

  if (tabs && sections.length > 1) {
    setExampleMarkup(pick(tabs.active));
    tabs.addEventListener('vk-change', (e) => {
      setExampleMarkup(pick(e.detail.index));
    });
  } else {
    setExampleMarkup(pick(0));
  }
}

function mountDemo(comp, container) {
  container.classList.remove('docs-demo-gallery', 'docs-demo--iframe');

  const sections = getDemoSections(comp);

  if (comp.iframeDemo) {
    container.classList.add('docs-demo--iframe');
    container.innerHTML = `<iframe class="docs-demo-iframe" src="${esc(comp.iframeDemo)}" title="${esc(comp.title)} demo"></iframe>`;
    container.querySelector('iframe')?.addEventListener('load', (e) => {
      syncDemoIframeTheme(e.target);
    });
    wireExampleSync(container, sections, comp);
    return;
  }

  if (sections.length === 1 && !sections[0].label) {
    container.innerHTML = sections[0].html;
  } else {
    container.classList.add('docs-demo-gallery');

    const panel = document.createElement('vk-panel');
    panel.setAttribute('fill', 'sunken');
    panel.setAttribute('padding', 'none');

    const tabs = document.createElement('vk-tabs');
    tabs.setAttribute('embedded', '');
    tabs.setAttribute(
      'labels',
      sections.map((s, i) => s.label || `Variant ${i + 1}`).join(','),
    );

    for (const s of sections) {
      const pane = document.createElement('div');
      pane.className = 'docs-demo-pane';
      if (s.iframe) {
        pane.classList.add('docs-demo-pane--iframe');
        const iframe = document.createElement('iframe');
        iframe.className = 'docs-demo-iframe';
        iframe.src = s.iframe;
        iframe.title = `${comp.title}${s.label ? ` — ${s.label}` : ''} demo`;
        iframe.addEventListener('load', (e) => syncDemoIframeTheme(e.target));
        pane.appendChild(iframe);
      } else {
        const body = document.createElement('div');
        body.innerHTML = s.html;
        while (body.firstChild) pane.appendChild(body.firstChild);
      }
      tabs.appendChild(pane);
    }

    panel.appendChild(tabs);
    container.replaceChildren(panel);
  }

  if (comp.init && demoInits[comp.init]) demoInits[comp.init](container);
  wireExampleSync(container, sections, comp);
}

/* ------------------------------------------------------------------ *
 * Renderers
 * ------------------------------------------------------------------ */

function jsonAttr(value) {
  return JSON.stringify(value).replace(/'/g, '&#39;');
}

function renderApiTable(title, rows, columns) {
  if (!rows?.length) return '';
  const tableRows = rows.map((row) => {
    const obj = {};
    columns.forEach((col) => {
      const key = col.toLowerCase();
      obj[col] = String(row[key] ?? row[col] ?? '—');
    });
    return obj;
  });
  return `
    <h3 class="docs-h3">${esc(title)}</h3>
    <vk-table stack-sm striped-cols columns="${esc(columns.join(','))}" rows='${jsonAttr(tableRows)}'></vk-table>`;
}

function renderResourceLinks(links) {
  if (!links?.length) return '';
  return `
    <div class="docs-resource-links">
      ${links.map((l) => `<vk-link href="${esc(l.href)}" external>${esc(l.label)}</vk-link>`).join('')}
    </div>`;
}

function renderComponentPage(categoryId, componentId) {
  const cat = getCategory(categoryId);
  const comp = getComponent(categoryId, componentId);
  const main = $('#docsMain');
  if (!cat || !comp) {
    main.innerHTML = '<p class="docs-empty">Component not found.</p>';
    return;
  }

  rememberComponentVisit(categoryId, componentId);
  syncComponentSearchRecents($('#docsComponentSearch'));

  document.title = `${comp.title} — SlopKit UI Docs`;

  const attrRows = (comp.attributes || []).map((a) => ({
    name: a.name,
    type: a.type || 'string',
    values: a.values?.length ? a.values.join(', ') : '—',
    default: a.default ?? '—',
    description: a.description || '—',
  }));

  const eventRows = (comp.events || []).map((e) => ({
    name: e.name,
    detail: e.detail || '—',
  }));

  const slotRows = (comp.slots || []).map((s) => ({
    name: s.name,
    description: s.description || '—',
  }));

  main.innerHTML = `
    <nav class="docs-breadcrumb">
      <a href="#/" data-nav>Docs</a>
      <span>/</span>
      <a href="#/${esc(categoryId)}" data-nav>${esc(cat.label)}</a>
      <span>/</span>
      <span>${esc(comp.title)}</span>
    </nav>
    <header class="docs-page-header">
      <code class="docs-tag">${esc(comp.tag)}</code>
      <h1>${esc(comp.title)}</h1>
      <p class="docs-lead">${esc(comp.description)}</p>
      ${renderResourceLinks(comp.links)}
    </header>

    <section class="docs-section">
      <h2 class="docs-h2">${comp.variantDemos?.length ? 'Demos' : 'Demo'}</h2>
      <div class="docs-demo" id="docsDemoMount"></div>
    </section>

    <section class="docs-section">
      <h2 class="docs-h2">Example</h2>
      <div id="docsExampleMount"></div>
    </section>

    <section class="docs-section">
      <h2 class="docs-h2">API</h2>
      ${renderApiTable('Attributes', attrRows, ['Name', 'Type', 'Values', 'Default', 'Description'])}
      ${renderApiTable('Events', eventRows, ['Name', 'Detail'])}
      ${renderApiTable('Slots', slotRows, ['Name', 'Description'])}
    </section>
  `;

  mountExample(comp);
  mountDemo(comp, $('#docsDemoMount'));
  highlightNav(categoryId, componentId);
}

function renderCategoryPage(categoryId) {
  const cat = getCategory(categoryId);
  const main = $('#docsMain');
  if (!cat) {
    main.innerHTML = '<p class="docs-empty">Category not found.</p>';
    return;
  }

  document.title = `${cat.label} — SlopKit UI Docs`;

  main.innerHTML = `
    <nav class="docs-breadcrumb">
      <a href="#/" data-nav>Docs</a>
      <span>/</span>
      <span>${esc(cat.label)}</span>
    </nav>
    <header class="docs-page-header">
      <h1>${esc(cat.label)}</h1>
      <p class="docs-lead">${esc(cat.description)}</p>
    </header>
    <div class="docs-card-grid">
      ${cat.components.map((comp) => `
        <a class="docs-card" href="#/${esc(categoryId)}/${esc(comp.id)}" data-nav>
          <code>${esc(comp.tag)}</code>
          <h3>${esc(comp.title)}</h3>
          <p>${esc(comp.description)}</p>
        </a>
      `).join('')}
    </div>
  `;
  highlightNav(categoryId, null);
}

function renderHome() {
  document.title = 'Documentation — SlopKit UI';
  const main = $('#docsMain');
  main.innerHTML = `
    <header class="docs-page-header docs-home-header">
      <h1>Documentation</h1>
      <p class="docs-lead">${getComponentCount()} themeable web components. Pick a category to browse API reference, live demos, and copy-paste examples.</p>
    </header>
    <div class="docs-card-grid">
      ${DOC_CATEGORIES.map((cat) => `
        <a class="docs-card docs-card-lg" href="#/${esc(cat.id)}" data-nav>
          <span class="docs-card-count">${cat.components.length} components</span>
          <h3>${esc(cat.label)}</h3>
          <p>${esc(cat.description)}</p>
        </a>
      `).join('')}
    </div>
    <section class="docs-section docs-quickstart">
      <h2 class="docs-h2">Quick start</h2>
      <vk-source-code lang="html" wrap>${esc(`<link rel="stylesheet" href="slopkit-ui.css">
<script type="importmap">
{ "imports": { "@slopkit/": "./" } }
<\/script>
<script type="module">
  import '@slopkit/vk-all.js';
<\/script>

<vk-button variant="primary">Hello</vk-button>`)}</vk-source-code>
    </section>
  `;
  highlightNav(null, null);
}

function renderSidebar() {
  const nav = $('#docsNav');
  nav.innerHTML = DOC_CATEGORIES.map((cat) => `
    <details class="docs-nav-group" ${parseRoute().category === cat.id ? 'open' : ''}>
      <summary><a href="#/${esc(cat.id)}" data-nav>${esc(cat.label)}</a></summary>
      <ul>
        ${cat.components.map((comp) => {
          const route = parseRoute();
          const active = route.category === cat.id && route.component === comp.id;
          return `<li><a href="#/${esc(cat.id)}/${esc(comp.id)}" data-nav class="${active ? 'active' : ''}">${esc(comp.title)}</a></li>`;
        }).join('')}
      </ul>
    </details>
  `).join('');
}

function highlightNav(categoryId, componentId) {
  renderSidebar();
}

function render() {
  const { category, component } = parseRoute();
  if (component && category) {
    const comp = getComponent(category, component);
    return ensureComponent(comp, category).then(() => {
      renderComponentPage(category, component);
    });
  }
  return ensureDocsShell().then(() => {
    if (category) renderCategoryPage(category);
    else renderHome();
  }).then(() => {
    const main = $('#docsMain');
    main?.scrollTo(0, 0);
  });
}

/* ------------------------------------------------------------------ *
 * Component search (command palette)
 * ------------------------------------------------------------------ */

const COMPONENT_RECENTS_KEY = 'vk-docs-component-recents';
const MAX_COMPONENT_RECENTS = 6;

const CATEGORY_SEARCH_ICONS = {
  layout: 'menu',
  typography: 'file_text',
  forms: 'edit',
  'data-display': 'chart',
  feedback: 'bell',
  overlay: 'external',
  navigation: 'chevron_right',
  media: 'file_image',
  charts: 'chart',
  communication: 'mail',
  date: 'activity',
  editor: 'file_code',
};

function componentSearchItem(comp, category) {
  return {
    value: `${category.id}/${comp.id}`,
    label: comp.title,
    hint: `${comp.tag} · ${category.label}`,
    icon: CATEGORY_SEARCH_ICONS[category.id] || 'file',
  };
}

function buildComponentSearchOptions() {
  return DOC_CATEGORIES.map((cat) => ({
    group: cat.label,
    items: cat.components.map((comp) => componentSearchItem(comp, cat)),
  }));
}

function loadComponentRecents() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COMPONENT_RECENTS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPONENT_RECENTS) : [];
  } catch {
    return [];
  }
}

function rememberComponentVisit(categoryId, componentId) {
  const cat = getCategory(categoryId);
  const comp = getComponent(categoryId, componentId);
  if (!cat || !comp) return loadComponentRecents();

  const entry = componentSearchItem(comp, cat);
  const recents = loadComponentRecents().filter((r) => r.value !== entry.value);
  recents.unshift(entry);
  const trimmed = recents.slice(0, MAX_COMPONENT_RECENTS);
  localStorage.setItem(COMPONENT_RECENTS_KEY, JSON.stringify(trimmed));
  return trimmed;
}

function syncComponentSearchRecents(palette) {
  if (!palette) return;
  palette.setAttribute('recents', JSON.stringify(loadComponentRecents()));
}

function initComponentSearch() {
  const palette = $('#docsComponentSearch');
  if (!palette) return;

  palette.setAttribute('options', JSON.stringify(buildComponentSearchOptions()));
  syncComponentSearchRecents(palette);

  const openSearch = () => {
    syncComponentSearchRecents(palette);
    palette.open = true;
  };

  $('#docsSearchBtn')?.addEventListener('click', openSearch);

  const kbd = $('.docs-search-kbd');
  if (kbd) {
    kbd.textContent = navigator.platform?.includes('Mac') ? '⌘K' : 'Ctrl K';
  }

  palette.addEventListener('vk-select', (e) => {
    const [categoryId, componentId] = String(e.detail.value).split('/');
    if (!categoryId || !componentId) return;
    rememberComponentVisit(categoryId, componentId);
    syncComponentSearchRecents(palette);
    navigate(categoryId, componentId);
  });

  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
    if (e.target.closest('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
    openSearch();
  });
}

function initMobileNav() {
  const toggle = $('#docsNavToggle');
  const sidebar = $('#docsSidebar');
  const backdrop = $('#docsNavBackdrop');
  if (!toggle || !sidebar) return;

  const mq = matchBreakpoint('--vk-breakpoint-sidebar');

  const close = () => {
    sidebar.classList.remove('open');
    backdrop?.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    sidebar.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('docs-nav-open');
  };

  const open = () => {
    if (!mq.matches) return;
    sidebar.classList.add('open');
    backdrop?.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation');
    sidebar.setAttribute('aria-hidden', 'false');
    document.body.classList.add('docs-nav-open');
  };

  if (mq.matches) sidebar.setAttribute('aria-hidden', 'true');

  toggle.addEventListener('click', () => {
    sidebar.classList.contains('open') ? close() : open();
  });

  backdrop?.addEventListener('click', close);

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-nav]')) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
      e.preventDefault();
      close();
    }
  });

  mq.addEventListener('change', (e) => {
    if (!e.matches) {
      close();
      sidebar.removeAttribute('aria-hidden');
    } else {
      sidebar.setAttribute('aria-hidden', 'true');
    }
  });
}

export function initDocs() {
  applyGlobalTheme();

  // The shared header drives the global theme; mirror its changes into charts
  // and the embedded demo iframes.
  document.addEventListener('vk-theme-changed', () => {
    document.querySelectorAll('vk-chart').forEach((c) => {
      if (typeof c._renderChart === 'function' && c._loaded) c._renderChart();
    });
    syncAllDemoIframes();
  });

  window.addEventListener('message', (e) => {
    if (e.data?.type !== 'vk-docs-demo-ready') return;
    for (const iframe of document.querySelectorAll('.docs-demo-iframe')) {
      if (iframe.contentWindow === e.source) {
        syncDemoIframeTheme(iframe);
        break;
      }
    }
  });

  window.addEventListener('hashchange', () => { render().catch(console.error); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-nav]')) {
      requestAnimationFrame(() => { render().catch(console.error); });
    }
  });

  render()
    .catch(console.error)
    .finally(() => {
      watchBreakpointAttributes(VK_BREAKPOINT_ATTRS);
      initComponentSearch();
      initMobileNav();
    });
}
