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

const dialogOpen = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

const dialogClosed = (id: string) => `
  (() => {
    const el = document.getElementById('${id}');
    return !!el && !el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

/** Where focus is, across open shadow roots: the dialog host tag and the control's label. */
const focusedControl = `
  (() => {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    if (!el) return { dialog: '', name: '' };
    const root = el.getRootNode();
    const hostEl = root && root.host ? root.host : el.closest('vk-modal, vk-drawer, vk-confirm');
    const host = hostEl ? hostEl.tagName.toLowerCase() : '';
    const name = el.getAttribute('aria-label') || (el.textContent || '').trim();
    return { dialog: host, name };
  })()
`;

const bodyScrollLocked = `
  getComputedStyle(document.body).overflowY === 'hidden'
`;

const bodyScrollUnlocked = `
  getComputedStyle(document.body).overflowY !== 'hidden'
`;

const FOCUS_TARGETS: Record<string, { dialog: string; name: string }> = {
  "the modal close button": { dialog: "vk-modal", name: "Close" },
  "the modal Cancel button": { dialog: "vk-modal", name: "Cancel" },
  "the modal Save button": { dialog: "vk-modal", name: "Save" },
  "the drawer close button": { dialog: "vk-drawer", name: "Close" },
  "the drawer Cancel button": { dialog: "vk-drawer", name: "Cancel" },
  "the drawer Apply button": { dialog: "vk-drawer", name: "Apply" },
  "the confirmation dialog Delete button": { dialog: "vk-confirm", name: "Delete" },
  "the confirmation dialog Keep button": { dialog: "vk-confirm", name: "Keep" },
};

Given("I open the overlays demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/overlays.html`);
  await waitUntil(ctx, `
    (() => {
      const modal = document.getElementById('modal');
      const confirm = document.getElementById('confirm');
      return !!(modal && modal.shadowRoot && confirm && confirm.shadowRoot)
        && document.documentElement.scrollHeight > window.innerHeight;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Overlays", "page");
});

Given("I open the drawer demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/overlays-drawer.html`);
  await waitUntil(ctx, `
    (() => {
      const drawer = document.getElementById('drawer');
      return !!(drawer && drawer.shadowRoot)
        && document.documentElement.scrollHeight > window.innerHeight;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Drawer", "page");
});

When("I open the drawer", async (ctx: Context) => {
  await ctx.browser.click("#openDrawer");
  await waitUntil(ctx, dialogOpen("drawer"));
  await waitUntil(ctx, `
    (() => {
      const drawer = document.getElementById('drawer');
      return !!drawer.shadowRoot.activeElement || drawer.contains(document.activeElement);
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Drawer", "drawer open");
});

When("I open the modal", async (ctx: Context) => {
  await ctx.browser.click("#openModal");
  await waitUntil(ctx, dialogOpen("modal"));
  await waitUntil(ctx, `
    (() => {
      const modal = document.getElementById('modal');
      return !!modal.shadowRoot.activeElement || modal.contains(document.activeElement);
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Overlays", "modal open");
});

When("I open the confirmation dialog", async (ctx: Context) => {
  await ctx.browser.click("#openConfirm");
  await waitUntil(ctx, dialogOpen("confirm"));
  await waitUntil(ctx, `
    (() => {
      const confirm = document.getElementById('confirm');
      return !!confirm.shadowRoot.activeElement || confirm.contains(document.activeElement);
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Overlays", "confirmation dialog open");
});

When("I press the {string} key", async (ctx: Context, key: string) => {
  await ctx.browser.press(key);
});

Then(/^focus is on (.+)$/, async (ctx: Context, label: string) => {
  const expected = FOCUS_TARGETS[label];
  if (!expected) throw new Error(`no focus target named "${label}"`);
  const actual = await ctx.browser.eval<{ dialog: string; name: string }>(focusedControl);
  if (actual.dialog !== expected.dialog || actual.name !== expected.name) {
    throw new Error(
      `expected focus on ${expected.name} in ${expected.dialog}, got ${actual.name || "(none)"} in ${actual.dialog || "(page)"}`
    );
  }
});

Then("the modal is closed", async (ctx: Context) => {
  await waitUntil(ctx, dialogClosed("modal"));
  await waitUntil(ctx, animationsSettled);
});

Then("the drawer is closed", async (ctx: Context) => {
  await waitUntil(ctx, dialogClosed("drawer"));
  await waitUntil(ctx, animationsSettled);
});

Then("the confirmation dialog is closed", async (ctx: Context) => {
  await waitUntil(ctx, dialogClosed("confirm"));
  await waitUntil(ctx, animationsSettled);
});

Then("page scrolling is locked", async (ctx: Context) => {
  await waitUntil(ctx, bodyScrollLocked);
});

Then("page scrolling is unlocked", async (ctx: Context) => {
  await waitUntil(ctx, bodyScrollUnlocked);
});
