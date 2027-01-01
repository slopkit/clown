import { Given, When, Then, type Context } from "@slopkit/hunt";
import { animationsSettled, baseUrl, closedProbe, openProbe, waitUntil } from "../lib/hunt.ts";

/** Where focus is, across open shadow roots: the dialog host tag and the control's label. */
const focusedControl = `
  (() => {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    if (!el) return { dialog: '', name: '' };
    const root = el.getRootNode();
    const hostEl = root && root.host ? root.host : el.closest('vk-modal, vk-drawer, vk-confirm, vk-form-dialog, vk-drawer-sidebar, vk-dock');
    const host = hostEl ? hostEl.tagName.toLowerCase() : '';
    const name = el.getAttribute('aria-label') || (el.textContent || '').trim() || el.getAttribute('placeholder') || '';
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
  "the form dialog Name field": { dialog: "vk-form-dialog", name: "Name" },
  "the non-dismissible form dialog Title field": { dialog: "vk-form-dialog", name: "Title" },
  "the lightbox close button": { dialog: "vk-lightbox", name: "Close" },
  "the lightbox opener": { dialog: "", name: "Open lightbox" },
  "the sidebar close button": { dialog: "vk-drawer-sidebar", name: "Close" },
  "the sidebar settings link": { dialog: "vk-drawer-sidebar", name: "Settings" },
  "the sidebar opener": { dialog: "", name: "Open sidebar" },
  "the push sidebar opener": { dialog: "", name: "Open push sidebar" },
  "the dock action button": { dialog: "vk-dock", name: "Add comment" },
  "the dock opener": { dialog: "", name: "Open dock" },
  "the palette search field": { dialog: "vk-command-palette", name: "Search commands…" },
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
  await waitUntil(ctx, openProbe("drawer"));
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
  await waitUntil(ctx, openProbe("modal"));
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
  await waitUntil(ctx, openProbe("confirm"));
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
  await waitUntil(ctx, closedProbe("modal"));
  await waitUntil(ctx, animationsSettled);
});

Then("the drawer is closed", async (ctx: Context) => {
  await waitUntil(ctx, closedProbe("drawer"));
  await waitUntil(ctx, animationsSettled);
});

Then("the confirmation dialog is closed", async (ctx: Context) => {
  await waitUntil(ctx, closedProbe("confirm"));
  await waitUntil(ctx, animationsSettled);
});

Then("page scrolling is locked", async (ctx: Context) => {
  await waitUntil(ctx, bodyScrollLocked);
});

Then("page scrolling is unlocked", async (ctx: Context) => {
  await waitUntil(ctx, bodyScrollUnlocked);
});

Given("I open the form dialog demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/overlays-form-dialog.html`);
  await waitUntil(ctx, `
    (() => {
      const form = document.getElementById('form');
      const locked = document.getElementById('lockedForm');
      return !!(form && form.shadowRoot && locked && locked.shadowRoot)
        && document.documentElement.scrollHeight > window.innerHeight;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Form dialog", "page");
});

When("I open the form dialog", async (ctx: Context) => {
  await ctx.browser.click("#openForm");
  await waitUntil(ctx, openProbe("form"));
  await waitUntil(ctx, `
    (() => {
      const form = document.getElementById('form');
      return !!form.shadowRoot.activeElement || form.contains(document.activeElement);
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Form dialog", "form dialog open");
});

When("I open the non-dismissible form dialog", async (ctx: Context) => {
  await ctx.browser.click("#openLockedForm");
  await waitUntil(ctx, openProbe("lockedForm"));
  await waitUntil(ctx, `
    (() => {
      const form = document.getElementById('lockedForm');
      return !!form.shadowRoot.activeElement || form.contains(document.activeElement);
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Form dialog", "non-dismissible form dialog open");
});

When("I click the confirmation dialog {word} button", async (ctx: Context, label: string) => {
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const confirm = document.getElementById('confirm');
      const button = [...confirm.shadowRoot.querySelectorAll('.footer button')]
        .find((el) => (el.textContent || '').trim() === ${JSON.stringify(label)});
      if (!button) return false;
      button.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the confirmation dialog has no "${label}" button`);
});

Then("the form dialog is closed", async (ctx: Context) => {
  await waitUntil(ctx, closedProbe("form"));
  await waitUntil(ctx, animationsSettled);
});

Then("the non-dismissible form dialog is still open", async (ctx: Context) => {
  await waitUntil(ctx, openProbe("lockedForm"));
  const locked = await ctx.browser.eval<boolean>(`
    (() => {
      const form = document.getElementById('lockedForm');
      return form.hasAttribute('open') && !form.hasAttribute('data-closing')
        && getComputedStyle(document.body).overflowY === 'hidden';
    })()
  `);
  if (!locked) throw new Error("expected the non-dismissible form dialog to stay open with scroll locked");
});

Then("the {word} dialog emitted {string}", async (ctx: Context, kind: string, expected: string) => {
  const ids: Record<string, string> = { confirmation: "confirm", form: "form" };
  const id = ids[kind];
  if (!id) throw new Error(`no dialog named "${kind}"`);
  await waitUntil(ctx, `Array.isArray(window.__dialogEvents)`);
  const events = await ctx.browser.eval<string[]>(`
    (window.__dialogEvents || [])
      .filter((entry) => entry.startsWith('${id}:'))
      .map((entry) => entry.slice(${id.length + 1}))
  `);
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  if (events.length !== expectedEvents.length || events.some((name, i) => name !== expectedEvents[i])) {
    throw new Error(`expected ${id} dialog events [${expectedEvents.join(", ")}], got [${events.join(", ")}]`);
  }
});

Then("the Escape key reached the page", async (ctx: Context) => {
  await waitUntil(ctx, `Number(window.__escapeKeydowns || 0) > 0`);
});

Then("the Escape key was kept from the page", async (ctx: Context) => {
  const reached = await ctx.browser.eval<number>(`Number(window.__escapeKeydowns || 0)`);
  if (reached !== 0) throw new Error(`expected Escape not to reach the page, got ${reached} keydown(s)`);
});
