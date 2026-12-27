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

const previewReady = `
  (() => {
    const frame = document.getElementById('preview');
    return !!(
      frame &&
      frame.contentDocument &&
      frame.contentDocument.body &&
      frame.contentDocument.body.dataset.previewReady === 'true'
    );
  })()
`;

Given("I open the theme editor demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/theme-editor.html`);
  await waitUntil(ctx, `document.querySelectorAll('#preset option').length > 0`);
  await waitUntil(ctx, previewReady);
  await ctx.screen("Theme editor", "before applying a preset", { full: true });
});

Then("the preset picker lists {int} themes", async (ctx: Context, count: number) => {
  const options = await ctx.browser.eval<string[]>(`
    [...document.querySelectorAll('#preset option')].map((o) => o.textContent)
  `);
  if (options.length !== count) {
    throw new Error(`expected ${count} presets, got ${options.length}: ${options.join(", ")}`);
  }
});

When("I apply the {string} preset", async (ctx: Context, name: string) => {
  const applied = await ctx.browser.eval<boolean>(`
    (() => {
      const select = document.getElementById('preset');
      const option = [...select.options].find((o) => o.textContent === ${JSON.stringify(name)});
      if (!option) return false;
      select.value = option.value;
      document.getElementById('apply').click();
      return true;
    })()
  `);
  if (!applied) throw new Error(`the preset "${name}" is not in the picker`);
  await waitUntil(ctx, `
    (() => {
      const style = document.head.querySelector('style[data-vk-theme-override]');
      const css = document.getElementById('css');
      return !!style && !!css && !css.hidden;
    })()
  `);
  await ctx.screen("Theme editor", `${name} preset applied`, { full: true });

});

When("I switch the preview to the dark theme", async (ctx: Context) => {
  await ctx.browser.eval(`
    (() => {
      const doc = document.getElementById('preview').contentDocument;
      doc.documentElement.setAttribute('data-vk-theme', 'dark');
      return true;
    })()
  `);
  await waitUntil(ctx, `
    (() => {
      const doc = document.getElementById('preview').contentDocument;
      return doc.documentElement.getAttribute('data-vk-theme') === 'dark';
    })()
  `);
  await ctx.screen("Theme editor", "preview switched to dark", { full: true });
});

Then("the editor page uses the primary colour {string}", async (ctx: Context, colour: string) => {
  const actual = await ctx.browser.eval<string>(`
    getComputedStyle(document.documentElement).getPropertyValue('--vk-color-primary').trim()
  `);
  if (actual.toLowerCase() !== colour.toLowerCase()) {
    throw new Error(`expected the editor page primary colour to be "${colour}", got "${actual}"`);
  }
});

Then("the editor page uses sharp corners", async (ctx: Context) => {
  const radius = await ctx.browser.eval<string>(`
    getComputedStyle(document.documentElement).getPropertyValue('--vk-radius-md').trim()
  `);
  if (radius !== "0" && radius !== "0px") {
    throw new Error(`expected sharp corners (--vk-radius-md: 0), got "${radius}"`);
  }
  const cardRadius = await ctx.browser.eval<string>(`
    getComputedStyle(document.getElementById('editor-card')).borderTopLeftRadius
  `);
  if (cardRadius !== "0px") {
    throw new Error(`expected the editor card corners to be square, got "${cardRadius}"`);
  }
});

Then("the preview uses the primary colour {string}", async (ctx: Context, colour: string) => {
  await waitUntil(ctx, `
    getComputedStyle(
      document.getElementById('preview').contentDocument.documentElement
    ).getPropertyValue('--vk-color-primary').trim().toLowerCase() === ${JSON.stringify(colour.toLowerCase())}
  `);
});

Then("the exported CSS names the {string} theme", async (ctx: Context, name: string) => {
  const css = await ctx.browser.eval<string>(`
    document.getElementById('css').textContent
  `);
  if (!css.includes(`SlopKit UI Theme: ${name}`)) {
    throw new Error(`the exported CSS does not name the theme "${name}": ${css.slice(0, 120)}`);
  }
});

Then("the exported CSS includes light, dark, and system dark blocks", async (ctx: Context) => {
  const css = await ctx.browser.eval<string>(`
    document.getElementById('css').textContent
  `);
  const expected = [":root {", '[data-vk-theme="dark"] {', "@media (prefers-color-scheme: dark)"];
  for (const marker of expected) {
    if (!css.includes(marker)) {
      throw new Error(`the exported CSS is missing "${marker}"`);
    }
  }
});
