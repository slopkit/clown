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

const animationsSettled = `
  document.getAnimations().every((a) => a.playState === 'finished')
`;

const lightboxOpen = `
  (() => {
    const el = document.getElementById('lightbox');
    return !!el && el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

const lightboxClosed = `
  (() => {
    const el = document.getElementById('lightbox');
    return !!el && !el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

Given("I open the lightbox demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/overlays-lightbox.html`);
  await waitUntil(ctx, `
    (() => {
      const lightbox = document.getElementById('lightbox');
      return !!(lightbox && lightbox.shadowRoot)
        && document.documentElement.scrollHeight > window.innerHeight;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Lightbox", "page");
});

When("I open the lightbox", async (ctx: Context) => {
  await ctx.browser.click("#openLightbox");
  await waitUntil(ctx, lightboxOpen);
  await waitUntil(ctx, `
    (() => {
      const lightbox = document.getElementById('lightbox');
      return !!lightbox.shadowRoot.activeElement || lightbox.contains(document.activeElement);
    })()
  `);
  await waitUntil(ctx, `
    (() => {
      const lightbox = document.getElementById('lightbox');
      const photo = lightbox.shadowRoot.querySelector('.photo');
      return !!photo && photo.complete && photo.naturalWidth > 0;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Lightbox", "lightbox open");
});

Then("the lightbox shows the {string} slide", async (ctx: Context, caption: string) => {
  const shown = await ctx.browser.eval<boolean>(`
    (() => {
      const lightbox = document.getElementById('lightbox');
      const items = JSON.parse(lightbox.getAttribute('items') || '[]');
      const index = Number(lightbox.getAttribute('index') || '0');
      const item = items[index];
      const captionEl = lightbox.shadowRoot.querySelector('.caption');
      const photo = lightbox.shadowRoot.querySelector('.photo');
      return !!item
        && (captionEl.textContent || '').trim() === ${JSON.stringify(caption)}
        && item.caption === ${JSON.stringify(caption)}
        && photo.getAttribute('src') === item.src
        && photo.complete && photo.naturalWidth > 0;
    })()
  `);
  if (!shown) {
    const actual = await ctx.browser.eval<string>(`
      (() => {
        const lightbox = document.getElementById('lightbox');
        const captionEl = lightbox.shadowRoot.querySelector('.caption');
        return (captionEl && captionEl.textContent || '').trim()
          + ' at index ' + (lightbox.getAttribute('index') || '0');
      })()
    `);
    throw new Error(`expected the lightbox to show "${caption}", got "${actual}"`);
  }
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Lightbox", `${caption}`);
});

When("I click the lightbox {word} button", async (ctx: Context, which: string) => {
  const selectors: Record<string, string> = {
    next: ".nav-next",
    previous: ".nav-prev",
    close: ".close",
  };
  const selector = selectors[which];
  if (!selector) throw new Error(`the lightbox has no "${which}" button`);
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const lightbox = document.getElementById('lightbox');
      const button = lightbox.shadowRoot.querySelector(${JSON.stringify(selector)});
      if (!button) return false;
      button.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the lightbox has no "${which}" button`);
});

Then("the lightbox is open", async (ctx: Context) => {
  await waitUntil(ctx, lightboxOpen);
});

Then("the lightbox is closed", async (ctx: Context) => {
  await waitUntil(ctx, lightboxClosed);
  await waitUntil(ctx, animationsSettled);
});

Then("the lightbox emitted {string}", async (ctx: Context, expected: string) => {
  await waitUntil(ctx, `Array.isArray(window.__lightboxEvents)`);
  const events = await ctx.browser.eval<string[]>(`
    (window.__lightboxEvents || [])
      .filter((entry) => entry.startsWith('lightbox:'))
      .map((entry) => entry.slice('lightbox:'.length))
  `);
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  if (events.length !== expectedEvents.length || events.some((name, i) => name !== expectedEvents[i])) {
    throw new Error(`expected lightbox events [${expectedEvents.join(", ")}], got [${events.join(", ")}]`);
  }
});
