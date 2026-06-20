import {
  DOC_CATEGORIES,
  getCategory,
  getComponent,
  getComponentCount,
} from './docs-data.js';
import {
  listSavedThemes,
  loadTheme,
  applyThemeOverrides,
  clearThemeOverrides,
} from '../core/vk-theme-editor.js';
import { setTheme, getTheme, toggleTheme } from '../core/vk-theme.js';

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
function prettifyExample(html) {
  const s = String(html).trim();
  if (!s.includes('<')) return s;
  return s.replace(/>\s*</g, '>\n<');
}

/** @param {{ modulePath?: string, moduleDir?: string, tag: string }} comp */
function renderImportExample(comp) {
  const dir = comp.moduleDir || 'forms';
  const path = comp.modulePath || `${dir}/${comp.tag}.js`;
  const dirLabel = dir.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return [
    '// All components',
    "import '@viber-kit/vk-all.js';",
    '',
    `// ${dirLabel} category`,
    `import '@viber-kit/${dir}.js';`,
    '',
    '// This component only',
    `import '@viber-kit/${path}';`,
  ].join('\n');
}

/* ------------------------------------------------------------------ *
 * Theme selector
 * ------------------------------------------------------------------ */

function renderThemeSelect() {
  const sel = $('#themeSelect');
  if (!sel) return;
  const themes = listSavedThemes();
  sel.innerHTML =
    '<option value="">Default theme</option>' +
    themes.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');

  const active = localStorage.getItem('viber-kit-themes');
  try {
    const { activeId } = JSON.parse(active || '{}');
    if (activeId) sel.value = activeId;
  } catch { /* ignore */ }
}

function applySavedTheme(id) {
  if (!id) {
    clearThemeOverrides();
    return;
  }
  const theme = loadTheme(id);
  if (theme) applyThemeOverrides({ light: theme.light, dark: theme.dark });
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
  try {
    const raw = localStorage.getItem('viber-kit-themes');
    if (!raw) return null;
    const { activeId, themes } = JSON.parse(raw);
    const theme = themes?.find((t) => t.id === activeId);
    if (!theme) return null;
    return { light: theme.light, dark: theme.dark };
  } catch {
    return null;
  }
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

function mountDemo(comp, container) {
  container.classList.remove('docs-demo-gallery', 'docs-demo--iframe');

  if (comp.iframeDemo) {
    container.classList.add('docs-demo--iframe');
    container.innerHTML = `<iframe class="docs-demo-iframe" src="${esc(comp.iframeDemo)}" title="${esc(comp.title)} demo"></iframe>`;
    container.querySelector('iframe')?.addEventListener('load', (e) => {
      syncDemoIframeTheme(e.target);
    });
    return;
  }

  const sections = comp.variantDemos?.length
    ? comp.variantDemos
    : [{ label: '', html: comp.demo || comp.example }];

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
      const body = document.createElement('div');
      body.innerHTML = s.html;
      while (body.firstChild) pane.appendChild(body.firstChild);
      tabs.appendChild(pane);
    }

    panel.appendChild(tabs);
    container.replaceChildren(panel);
  }

  if (comp.init && demoInits[comp.init]) demoInits[comp.init](container);
}

/* ------------------------------------------------------------------ *
 * Renderers
 * ------------------------------------------------------------------ */

function renderApiTable(title, rows, columns) {
  if (!rows?.length) return '';
  const head = columns.map((c) => `<th>${esc(c)}</th>`).join('');
  const body = rows.map((row) =>
    `<tr>${columns.map((col) => {
      const key = col.toLowerCase();
      let val = row[key] ?? row[col] ?? '';
      if (key === 'values' && Array.isArray(val)) val = val.join(', ');
      return `<td>${esc(val)}</td>`;
    }).join('')}</tr>`
  ).join('');
  return `
    <h3 class="docs-h3">${esc(title)}</h3>
    <div class="docs-table-wrap">
      <table class="docs-table">
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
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

  document.title = `${comp.title} — Viber Kit Docs`;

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
    </header>

    <section class="docs-section">
      <h2 class="docs-h2">${comp.variantDemos?.length ? 'Demos' : 'Demo'}</h2>
      <div class="docs-demo" id="docsDemoMount"></div>
    </section>

    <section class="docs-section">
      <h2 class="docs-h2">API</h2>
      ${renderApiTable('Attributes', attrRows, ['Name', 'Type', 'Values', 'Default', 'Description'])}
      ${renderApiTable('Events', eventRows, ['Name', 'Detail'])}
      ${renderApiTable('Slots', slotRows, ['Name', 'Description'])}
    </section>

    <section class="docs-section">
      <h2 class="docs-h2">Example</h2>
      <h3 class="docs-h3">Import</h3>
      <p class="docs-example-note">Pick one import below. Requires an importmap and <code>viber-kit.css</code> — see <a href="#/" data-nav>Overview</a>.</p>
      <vk-source-code lang="javascript" linenumbers id="docsImport">${esc(renderImportExample(comp))}</vk-source-code>
      <h3 class="docs-h3">Markup</h3>
      <vk-source-code lang="html" linenumbers id="docsExample">${esc(prettifyExample(comp.example))}</vk-source-code>
    </section>
  `;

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

  document.title = `${cat.label} — Viber Kit Docs`;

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
  document.title = 'Documentation — Viber Kit';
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
      <vk-source-code lang="html">${esc(`<link rel="stylesheet" href="viber-kit.css">
<script type="importmap">
{ "imports": { "@viber-kit/": "./" } }
<\/script>
<script type="module">
  import '@viber-kit/vk-all.js';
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
  if (component && category) renderComponentPage(category, component);
  else if (category) renderCategoryPage(category);
  else renderHome();
  window.scrollTo(0, 0);
}

function updateThemeLabel() {
  const el = $('#themeModeLabel');
  if (el) el.textContent = getTheme() === 'dark' ? 'Light' : 'Dark';
}

export function initDocs() {
  renderThemeSelect();

  const sel = $('#themeSelect');
  if (sel?.value) applySavedTheme(sel.value);

  sel?.addEventListener('change', (e) => {
    applySavedTheme(e.target.value);
    syncAllDemoIframes();
  });

  $('#themeModeBtn')?.addEventListener('click', () => {
    toggleTheme();
    updateThemeLabel();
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

  window.addEventListener('hashchange', render);
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-nav]')) {
      requestAnimationFrame(render);
    }
  });

  render();
  updateThemeLabel();
}
