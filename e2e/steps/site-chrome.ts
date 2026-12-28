import { Given, When, Then, type Context } from "@slopkit/hunt";

const baseUrl = () => process.env.HUNT_BASE_URL || "http://localhost:8080";

/** Poll a page expression until it returns truthy. */
async function waitUntil(ctx: Context, js: string, timeoutMs = 10000): Promise<void> {
  const start = Date.now();
  for (;;) {
    const value = await ctx.browser.eval<boolean>(js);
    if (value) return;
    if (Date.now() - start > timeoutMs) {
      throw new Error(`timed out waiting for: ${js}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

const header = `
  document.querySelector('vk-site-header').shadowRoot
`;

const footer = `
  document.querySelector('vk-site-footer').shadowRoot
`;

Given("I open the site chrome demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/site-chrome.html`);
  await waitUntil(ctx, `
    (() => {
      const h = document.querySelector('vk-site-header');
      const f = document.querySelector('vk-site-footer');
      return !!(
        h && h.shadowRoot && h.shadowRoot.querySelector('#paletteBtn') &&
        h.shadowRoot.querySelector('#paletteName')?.textContent?.includes('Ada') &&
        f && f.shadowRoot && f.shadowRoot.querySelector('.foot')
      );
    })()
  `);
  await ctx.screen("Site chrome", "page", { full: true });
});

When("I open the theme picker", async (ctx: Context) => {
  await ctx.browser.eval(`
    ${header}.querySelector('#paletteBtn').click();
    true
  `);
  await waitUntil(ctx, `
    (() => {
      const root = ${header};
      const panel = root.querySelector('#palettePanel');
      return !!panel && !panel.hidden;
    })()
  `);
  await ctx.browser.eval(`
    (() => {
      const root = ${header};
      const panel = root.querySelector('#palettePanel');
      const savedItem = [...root.querySelectorAll('#paletteList .item')].find(
        (el) => el.dataset.kind === 'saved'
      );
      if (savedItem) savedItem.scrollIntoView({ block: 'nearest' });
      else panel.scrollTop = panel.scrollHeight;
      return true;
    })()
  `);
  await ctx.screen("Site chrome", "theme picker open", { full: true });
});

Then("the theme picker lists {int} themes", async (ctx: Context, count: number) => {
  const items = await ctx.browser.eval<string[]>(`
    [...${header}.querySelectorAll('#paletteList .item')].map((el) => el.dataset.kind)
  `);
  if (items.length !== count) {
    throw new Error(`expected ${count} themes in the picker, got ${items.length}: ${items.join(", ")}`);
  }
});

Then("the theme picker shows the saved theme {string}", async (ctx: Context, name: string) => {
  const saved = await ctx.browser.eval<{
    text: string;
    id: string;
    hasMarkup: boolean;
    dots: number;
  }>(`
    (() => {
      const root = ${header};
      const item = [...root.querySelectorAll('#paletteList .item')].find(
        (el) => el.dataset.kind === 'saved'
      );
      if (!item) return null;
      const label = item.querySelector('.item-name');
      return {
        text: label ? label.textContent : '',
        id: item.dataset.id || '',
        hasMarkup: !!(label && label.querySelector('b')),
        dots: item.querySelectorAll('.vk-sc-dot').length,
      };
    })()
  `);
  if (!saved) throw new Error("the theme picker has no saved theme");
  if (saved.text !== name) {
    throw new Error(`expected the saved theme name to read ${JSON.stringify(name)}, got ${JSON.stringify(saved.text)}`);
  }
  if (saved.hasMarkup) {
    throw new Error("the saved theme name was rendered as HTML instead of text");
  }
  if (saved.id !== "theme-'quoted'") {
    throw new Error(`expected the saved theme id to stay intact, got ${JSON.stringify(saved.id)}`);
  }
  if (saved.dots === 0) {
    throw new Error("the saved theme has no swatch dots");
  }
});

When("I choose the saved theme {string}", async (ctx: Context, name: string) => {
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const root = ${header};
      const item = [...root.querySelectorAll('#paletteList .item')].find(
        (el) => el.dataset.kind === 'saved' && el.querySelector('.item-name')?.textContent === ${JSON.stringify(name)}
      );
      if (!item) return false;
      item.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the theme picker has no saved theme named ${JSON.stringify(name)}`);
  await waitUntil(ctx, `
    (() => {
      const root = ${header};
      const panel = root.querySelector('#palettePanel');
      const nameEl = root.querySelector('#paletteName');
      return !!panel && panel.hidden && nameEl?.textContent === ${JSON.stringify(name)};
    })()
  `);
  await ctx.screen("Site chrome", "saved theme chosen", { full: true });
});

Then("the page uses the primary colour {string}", async (ctx: Context, colour: string) => {
  const actual = await ctx.browser.eval<string>(`
    getComputedStyle(document.documentElement).getPropertyValue('--vk-color-primary').trim()
  `);
  if (actual.toLowerCase() !== colour.toLowerCase()) {
    throw new Error(`expected the page primary colour to be "${colour}", got "${actual}"`);
  }
});

Then("the site header links to the site sections", async (ctx: Context) => {
  const links = await ctx.browser.eval<Array<{ label: string; href: string }>>(`
    (() => {
      const root = ${header};
      const brand = root.querySelector('.brand');
      const nav = [...root.querySelectorAll('.vk-sc-nav-link')].map((a) => ({
        label: (a.dataset.page || a.textContent).trim(),
        href: a.getAttribute('href') || '',
      }));
      return [{ label: brand ? brand.getAttribute('aria-label') || '' : '', href: brand?.getAttribute('href') || '' }, ...nav];
    })()
  `);
  const expected = [
    { label: 'SlopKit UI home', href: '/index.html' },
    { label: 'demo', href: '/index.html' },
    { label: 'docs', href: '/docs/index.html' },
    { label: 'editor', href: '/theme-editor.html' },
    { label: 'GitHub', href: 'https://github.com/slopkit/clown' },
  ];
  const format = (rows: Array<{ label: string; href: string }>) =>
    rows.map((r) => `${r.label}|${r.href}`);
  if (JSON.stringify(format(links)) !== JSON.stringify(format(expected))) {
    throw new Error(`expected header links ${JSON.stringify(expected)}, got ${JSON.stringify(links)}`);
  }
});

Then("the footer links to the site sections", async (ctx: Context) => {
  const links = await ctx.browser.eval<Array<{ label: string; href: string }>>(`
    (() => {
      const root = ${footer};
      const brand = root.querySelector('.foot-brand');
      const nav = [...root.querySelectorAll('.foot-nav a')].map((a) => ({
        label: a.textContent.trim(),
        href: a.getAttribute('href') || '',
      }));
      return [{ label: brand ? brand.textContent.trim().replace(/^SK/, '').trim() : '', href: brand?.getAttribute('href') || '' }, ...nav];
    })()
  `);
  const expected = [
    { label: 'SlopKit UI', href: '/index.html' },
    { label: 'About', href: '/index.html' },
    { label: 'Docs', href: '/docs/index.html' },
    { label: 'Theme Editor', href: '/theme-editor.html' },
    { label: 'GitHub', href: 'https://github.com/slopkit/clown' },
  ];
  const format = (rows: Array<{ label: string; href: string }>) =>
    rows.map((r) => `${r.label}|${r.href}`);
  if (JSON.stringify(format(links)) !== JSON.stringify(format(expected))) {
    throw new Error(`expected footer links ${JSON.stringify(expected)}, got ${JSON.stringify(links)}`);
  }
});
