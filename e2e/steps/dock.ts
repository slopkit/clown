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

const DOCK_IDS: Record<string, string> = {
  overlay: "dock",
  "non-dismissible": "lockedDock",
  contained: "containedDock",
};

function dockId(word: string): string {
  const id = DOCK_IDS[word];
  if (!id) throw new Error(`no dock named "${word}"`);
  return id;
}

const dockOpen = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

const dockClosed = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && !el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

Given("I open the dock demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/overlays-dock.html`);
  await waitUntil(ctx, `
    (() => {
      const dock = document.getElementById('dock');
      const locked = document.getElementById('lockedDock');
      const contained = document.getElementById('containedDock');
      return !!(dock && dock.shadowRoot && locked && locked.shadowRoot
        && contained && contained.shadowRoot)
        && document.documentElement.scrollHeight > window.innerHeight;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Dock", "page");
});

When("I open the {word} dock", async (ctx: Context, word: string) => {
  const id = dockId(word);
  const openers: Record<string, string> = {
    overlay: "#openDock",
    "non-dismissible": "#openLockedDock",
    contained: "#openContainedDock",
  };
  await ctx.browser.click(openers[word]);
  await waitUntil(ctx, dockOpen(id));
  await waitUntil(ctx, `
    (() => {
      const el = document.getElementById('${id}');
      return !!el.shadowRoot.activeElement || el.contains(document.activeElement);
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Dock", `${word} dock open`);
});

When("I click the {word} dock backdrop", async (ctx: Context, word: string) => {
  const id = dockId(word);
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const el = document.getElementById('${id}');
      const backdrop = el.shadowRoot.querySelector('.backdrop');
      if (!backdrop) return false;
      backdrop.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the ${word} dock has no backdrop`);
});

When("I click the {word} dock close button", async (ctx: Context, word: string) => {
  const id = dockId(word);
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const el = document.getElementById('${id}');
      const button = el.shadowRoot.querySelector('[data-action="close"]');
      if (!button) return false;
      button.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the ${word} dock has no close button`);
});

When("I click the {word} dock pin button", async (ctx: Context, word: string) => {
  const id = dockId(word);
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const el = document.getElementById('${id}');
      const toggle = el.shadowRoot.querySelector('[data-action="toggle-pin"]');
      const button = toggle && toggle.shadowRoot && toggle.shadowRoot.querySelector('button');
      if (!button) return false;
      button.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the ${word} dock has no pin button`);
});

Then("the {word} dock is open", async (ctx: Context, word: string) => {
  await waitUntil(ctx, dockOpen(dockId(word)));
});

Then("the {word} dock is closed", async (ctx: Context, word: string) => {
  const id = dockId(word);
  await waitUntil(ctx, dockClosed(id));
  await waitUntil(ctx, animationsSettled);
  const closing = await ctx.browser.eval<boolean>(`Boolean(window.__closingSeen && window.__closingSeen['${id}'])`);
  if (closing) throw new Error(`expected the ${word} dock to close without data-closing`);
});

Then("the {word} dock is pinned", async (ctx: Context, word: string) => {
  const id = dockId(word);
  await waitUntil(ctx, `
    (() => {
      const el = document.getElementById('${id}');
      const toggle = el.shadowRoot.querySelector('[data-action="toggle-pin"]');
      return el.getAttribute('data-mode') === 'push'
        && !!toggle && toggle.hasAttribute('pressed');
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Dock", `${word} dock pinned`);
});

Then("the {word} dock is unpinned", async (ctx: Context, word: string) => {
  const id = dockId(word);
  await waitUntil(ctx, `
    (() => {
      const el = document.getElementById('${id}');
      const toggle = el.shadowRoot.querySelector('[data-action="toggle-pin"]');
      return el.getAttribute('data-mode') === 'overlay'
        && !!toggle && !toggle.hasAttribute('pressed');
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Dock", `${word} dock unpinned`);
});

Then("the {word} dock emitted {string}", async (ctx: Context, word: string, expected: string) => {
  const id = dockId(word);
  await waitUntil(ctx, `Array.isArray(window.__dockEvents)`);
  const events = await ctx.browser.eval<string[]>(`
    (window.__dockEvents || [])
      .filter((entry) => entry.startsWith('${id}:'))
      .map((entry) => entry.slice(${id.length + 1}))
  `);
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  if (events.length !== expectedEvents.length || events.some((name, i) => name !== expectedEvents[i])) {
    throw new Error(`expected ${word} dock events [${expectedEvents.join(", ")}], got [${events.join(", ")}]`);
  }
});

Then("the dock pushes the page", async (ctx: Context) => {
  await waitUntil(ctx, `document.body.classList.contains('vk-dock-push')`);
});

Then("the dock does not push the page", async (ctx: Context) => {
  await waitUntil(ctx, `!document.body.classList.contains('vk-dock-push')`);
});

Then("the contained dock pushes the content column", async (ctx: Context) => {
  await waitUntil(ctx, `document.getElementById('content').classList.contains('vk-dock-push')`);
});

Then("the contained dock covers the content column", async (ctx: Context) => {
  await waitUntil(ctx, `
    (() => {
      const el = document.getElementById('containedDock');
      const column = document.getElementById('content');
      const a = el.getBoundingClientRect();
      const b = column.getBoundingClientRect();
      return Math.abs(a.top - b.top) <= 2
        && Math.abs(a.left - b.left) <= 2
        && Math.abs(a.width - b.width) <= 2
        && Math.abs(a.height - b.height) <= 2;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Dock", "contained dock");
});
