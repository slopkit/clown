import { Given, When, Then, type Context } from "@slopkit/hunt";

const baseUrl = () => process.env.HUNT_BASE_URL || "http://localhost:8080";

/** Poll a page expression until it returns truthy. */
async function waitUntil(ctx: Context, js: string, timeoutMs = 20000): Promise<void> {
  const start = Date.now();
  for (;;) {
    const value = await ctx.browser.eval<boolean>(js);
    if (value) return;
    if (Date.now() - start > timeoutMs) {
      throw new Error(`timed out waiting for: ${js}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

const tagFor = (kind: string) => (kind === "radar" ? "vk-radar" : "vk-chart");

const chartReady = (tag: string) => `
  (() => {
    const el = document.querySelector('${tag}');
    const canvas = el && el.shadowRoot && el.shadowRoot.querySelector('canvas');
    return !!(canvas && canvas.width > 0 && canvas.height > 0);
  })()
`;

Given("I open the charts demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/charts.html`);
  await waitUntil(ctx, chartReady("vk-chart"));
  await waitUntil(ctx, chartReady("vk-radar"));
  await ctx.screen("Charts", "light theme", { full: true });
});

When("I switch the page to the dark theme", async (ctx: Context) => {
  await ctx.browser.eval(`
    document.documentElement.setAttribute('data-vk-theme', 'dark');
    true
  `);
  await waitUntil(ctx, `
    (() => {
      const el = document.querySelector('vk-chart');
      return getComputedStyle(el).getPropertyValue('--vk-color-text').trim() === '#f1f4f9'
        && !!el.shadowRoot.querySelector('canvas');
    })()
  `);
  await ctx.screen("Charts", "dark theme", { full: true });
});

When("I resize the bar chart to 320 pixels", async (ctx: Context) => {
  await ctx.browser.eval(`
    document.getElementById('revenue').setAttribute('height', '320');
    true
  `);
});

Then("the {word} chart is drawn", async (ctx: Context, kind: string) => {
  await waitUntil(ctx, chartReady(tagFor(kind)));
  const drawn = await ctx.browser.eval<boolean>(`
    (() => {
      const el = document.querySelector('${tagFor(kind)}');
      const canvas = el && el.shadowRoot && el.shadowRoot.querySelector('canvas');
      return !!(canvas && canvas.getBoundingClientRect().height > 0);
    })()
  `);
  if (!drawn) throw new Error(`the ${kind} chart is not drawn`);
});

Then("the {word} chart is labelled {string}", async (ctx: Context, kind: string, label: string) => {
  const actual = await ctx.browser.eval<string>(`
    (() => {
      const el = document.querySelector('${tagFor(kind)}');
      const container = el && el.shadowRoot && el.shadowRoot.querySelector('.container');
      return container ? container.getAttribute('aria-label') : '';
    })()
  `);
  if (actual !== label) {
    throw new Error(`expected the ${kind} chart label to be "${label}", got "${actual}"`);
  }
});

Then("the bar chart is {int} pixels tall", async (ctx: Context, pixels: number) => {
  const height = await ctx.browser.eval<number>(`
    (() => {
      const el = document.querySelector('vk-chart');
      return el.getBoundingClientRect().height;
    })()
  `);
  if (Math.round(height) !== pixels) {
    throw new Error(`expected the bar chart to be ${pixels}px tall, got ${height}px`);
  }
});
