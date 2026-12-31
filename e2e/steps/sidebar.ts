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

const SIDEBAR_IDS: Record<string, string> = { overlay: "sidebar", push: "pushSidebar" };

function sidebarId(word: string): string {
  const id = SIDEBAR_IDS[word];
  if (!id) throw new Error(`no sidebar named "${word}"`);
  return id;
}

const sidebarOpen = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

const sidebarClosed = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && !el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

Given("I open the sidebar demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/overlays-drawer-sidebar.html`);
  await waitUntil(ctx, `
    (() => {
      const sidebar = document.getElementById('sidebar');
      const push = document.getElementById('pushSidebar');
      return !!(sidebar && sidebar.shadowRoot && push && push.shadowRoot)
        && document.documentElement.scrollHeight > window.innerHeight;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Sidebar", "page");
});

When("I open the {word} sidebar", async (ctx: Context, word: string) => {
  const id = sidebarId(word);
  const opener = word === "overlay" ? "#openSidebar" : "#openPushSidebar";
  await ctx.browser.click(opener);
  await waitUntil(ctx, sidebarOpen(id));
  if (word === "overlay") {
    await waitUntil(ctx, `
      (() => {
        const el = document.getElementById('${id}');
        return !!el.shadowRoot.activeElement || el.contains(document.activeElement);
      })()
    `);
  }
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Sidebar", `${word} sidebar open`);
});

When("I click the sidebar backdrop", async (ctx: Context) => {
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const el = document.getElementById('sidebar');
      const backdrop = el.shadowRoot.querySelector('.backdrop');
      if (!backdrop) return false;
      backdrop.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error("the sidebar has no backdrop");
});

When("I click the {word} sidebar close button", async (ctx: Context, word: string) => {
  const id = sidebarId(word);
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const el = document.getElementById('${id}');
      const button = el.shadowRoot.querySelector('.close-btn');
      if (!button) return false;
      button.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the ${word} sidebar has no close button`);
});

Then("the {word} sidebar is closed", async (ctx: Context, word: string) => {
  const id = sidebarId(word);
  await waitUntil(ctx, sidebarClosed(id));
  await waitUntil(ctx, animationsSettled);
  const closing = await ctx.browser.eval<boolean>(`Boolean(window.__closingSeen && window.__closingSeen['${id}'])`);
  if (closing) throw new Error(`expected the ${word} sidebar to close without data-closing`);
});

Then("the {word} sidebar emitted {string}", async (ctx: Context, word: string, expected: string) => {
  const id = sidebarId(word);
  await waitUntil(ctx, `Array.isArray(window.__sidebarEvents)`);
  const events = await ctx.browser.eval<string[]>(`
    (window.__sidebarEvents || [])
      .filter((entry) => entry.startsWith('${id}:'))
      .map((entry) => entry.slice(${id.length + 1}))
  `);
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  if (events.length !== expectedEvents.length || events.some((name, i) => name !== expectedEvents[i])) {
    throw new Error(`expected ${word} sidebar events [${expectedEvents.join(", ")}], got [${events.join(", ")}]`);
  }
});
