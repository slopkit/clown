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

const paletteOpen = `
  (() => {
    const el = document.getElementById('palette');
    return !!el && el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

const paletteClosed = `
  (() => {
    const el = document.getElementById('palette');
    return !!el && !el.hasAttribute('open') && !el.hasAttribute('data-closing');
  })()
`;

const resultsText = `
  (() => {
    const el = document.getElementById('palette');
    return [...el.shadowRoot.querySelectorAll('.results .item-label')]
      .map((item) => (item.textContent || '').trim())
      .join(', ');
  })()
`;

const activeItemText = `
  (() => {
    const el = document.getElementById('palette');
    const active = el.shadowRoot.querySelector('.results .item.active .item-label');
    return active ? (active.textContent || '').trim() : '';
  })()
`;

const deepestActive = `
  (() => {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    return el;
  })()
`;

async function paletteEvents(ctx: Context, id = "palette"): Promise<Array<{ type: string; detail: Record<string, unknown> }>> {
  return ctx.browser.eval<Array<{ type: string; detail: Record<string, unknown> }>>(`
    (window.__paletteEvents || []).filter((entry) => entry.id === ${JSON.stringify(id)})
  `);
}

async function waitForExactPaletteEvents(ctx: Context, expected: string[], id = "palette"): Promise<void> {
  const start = Date.now();
  for (;;) {
    const actual = (await paletteEvents(ctx, id)).map((entry) => entry.type);
    if (actual.length === expected.length && actual.every((name, i) => name === expected[i])) return;
    if (Date.now() - start > 10000) {
      throw new Error(`expected palette events [${expected.join(", ")}], got [${actual.join(", ")}]`);
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

Given("I open the command palette demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/overlays-command-palette.html`);
  await waitUntil(ctx, `
    (() => {
      const palette = document.getElementById('palette');
      return !!(palette && palette.shadowRoot && palette.shadowRoot.querySelector('input'))
        && Array.isArray(window.__paletteEvents)
        && document.documentElement.scrollHeight > window.innerHeight;
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Command palette", "page");
});

When("I open the command palette", async (ctx: Context) => {
  await ctx.browser.click("#openPalette");
  await waitUntil(ctx, paletteOpen);
  await waitUntil(ctx, `
    (() => {
      const palette = document.getElementById('palette');
      const input = palette.shadowRoot.activeElement;
      return !!input && input.tagName === 'INPUT' && input.value === '';
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Command palette", "palette open");
});

When("I type {string} in the palette search", async (ctx: Context, value: string) => {
  const typed = await ctx.browser.eval<boolean>(`
    (() => {
      const palette = document.getElementById('palette');
      const input = palette.shadowRoot.querySelector('input');
      if (!input) return false;
      input.focus();
      input.value = ${JSON.stringify(value)};
      window.__lastInputAt = performance.now();
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      return true;
    })()
  `);
  if (!typed) throw new Error("the command palette has no search input");
});

Then("the palette results are {string}", async (ctx: Context, expected: string) => {
  await waitUntil(ctx, `${resultsText.trim()} === ${JSON.stringify(expected)}`);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Command palette", `results ${expected}`);
});

Then("the palette results are {string} with {string} active", async (ctx: Context, expected: string, active: string) => {
  await waitUntil(ctx, `${resultsText.trim()} === ${JSON.stringify(expected)}`);
  await waitUntil(ctx, `${activeItemText.trim()} === ${JSON.stringify(active)}`);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Command palette", `results ${expected}`);
});

Then("the active palette item is {string}", async (ctx: Context, expected: string) => {
  const start = Date.now();
  let actual = "";
  for (;;) {
    actual = await ctx.browser.eval<string>(activeItemText);
    if (actual === expected) break;
    if (Date.now() - start > 10000) {
      throw new Error(`expected the active palette item to be ${expected}, got ${actual || "(none)"}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await ctx.screen("Command palette", `active ${expected}`);
});

Then("the palette emitted a debounced search for {string}", async (ctx: Context, expected: string) => {
  const start = Date.now();
  for (;;) {
    const entry = await ctx.browser.eval<{ value?: string; delay?: number } | null>(`
      (() => {
        const event = (window.__paletteEvents || [])
          .filter((item) => item.id === 'palette')
          .find((item) => item.type === 'vk-search');
        if (!event) return null;
        return { value: event.detail.value, delay: event.at - (window.__lastInputAt || 0) };
      })()
    `);
    if (entry) {
      if (entry.value !== expected) {
        throw new Error(`expected the palette to search for ${expected}, got ${JSON.stringify(entry.value)}`);
      }
      if ((entry.delay || 0) < 150) {
        throw new Error(`expected the search to be debounced, got it after ${Math.round(entry.delay || 0)} ms`);
      }
      return;
    }
    if (Date.now() - start > 10000) {
      throw new Error(`timed out waiting for the palette to search for ${expected}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
});

When("I click the palette item {string}", async (ctx: Context, label: string) => {
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const palette = document.getElementById('palette');
      const item = [...palette.shadowRoot.querySelectorAll('.results .item')]
        .find((el) => ((el.querySelector('.item-label') || {}).textContent || '').trim() === ${JSON.stringify(label)});
      if (!item) return false;
      item.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`the command palette has no "${label}" item`);
});

When("I click the palette backdrop", async (ctx: Context) => {
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const palette = document.getElementById('palette');
      const backdrop = palette.shadowRoot.querySelector('.backdrop');
      if (!backdrop) return false;
      backdrop.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error("the command palette has no backdrop");
});

When("I press the mouse inside the palette panel", async (ctx: Context) => {
  const pressed = await ctx.browser.eval<boolean>(`
    (() => {
      const palette = document.getElementById('palette');
      const panel = palette.shadowRoot.querySelector('.panel');
      if (!panel) return false;
      panel.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true }));
      return true;
    })()
  `);
  if (!pressed) throw new Error("the command palette has no panel");
});

When("I press the mouse outside the palette", async (ctx: Context) => {
  await ctx.browser.eval(`
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true }))
  `);
});

Then("the command palette is closed", async (ctx: Context) => {
  await waitUntil(ctx, paletteClosed);
  await waitUntil(ctx, animationsSettled);
});

Then("the command palette is still open", async (ctx: Context) => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  await waitUntil(ctx, `
    (() => {
      const palette = document.getElementById('palette');
      const events = (window.__paletteEvents || []).filter((entry) => entry.id === 'palette');
      return palette.hasAttribute('open') && !palette.hasAttribute('data-closing')
        && !events.some((entry) => entry.type === 'vk-close');
    })()
  `);
  await ctx.screen("Command palette", "still open after inside mousedown");
});

Then("the palette emitted {string}", async (ctx: Context, expected: string) => {
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  await waitForExactPaletteEvents(ctx, expectedEvents);
});

Then("the palette selected {string} and closed with events {string}", async (ctx: Context, value: string, expected: string) => {
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  await waitUntil(ctx, paletteClosed);
  await waitUntil(ctx, animationsSettled);
  await waitForExactPaletteEvents(ctx, expectedEvents);
  const events = await paletteEvents(ctx);
  const selected = events.find((entry) => entry.type === "vk-select");
  if (!selected || selected.detail.value !== value) {
    throw new Error(`expected the palette to select ${JSON.stringify(value)}, got ${JSON.stringify(selected && selected.detail.value)}`);
  }
  const selectIndex = events.findIndex((entry) => entry.type === "vk-select");
  const closeIndex = events.findIndex((entry) => entry.type === "vk-close");
  if (!(selectIndex >= 0 && closeIndex > selectIndex)) {
    throw new Error(`expected vk-select before vk-close, got [${events.map((entry) => entry.type).join(", ")}]`);
  }
  await ctx.screen("Command palette", `closed after selecting ${value}`);
});

Then("the palette shows recents again", async (ctx: Context) => {
  await waitUntil(ctx, `
    (() => {
      const palette = document.getElementById('palette');
      const input = palette.shadowRoot.querySelector('input');
      return input && input.value === ''
        && ${resultsText.trim()} === "Recent command";
    })()
  `);
});

Then("the Tab key was left to the page", async (ctx: Context) => {
  const tabs = await ctx.browser.eval<Array<{ defaultPrevented: boolean }>>(`window.__tabKeydowns || []`);
  if (!tabs.length) throw new Error("no Tab keydown reached the page");
  if (tabs.some((entry) => entry.defaultPrevented)) {
    throw new Error("expected the palette not to prevent Tab");
  }
});

Then("focus left the command palette", async (ctx: Context) => {
  await waitUntil(ctx, `
    (() => {
      const palette = document.getElementById('palette');
      const active = ${deepestActive.trim()};
      return !palette.shadowRoot.activeElement
        && !(active && palette.contains(active))
        && active !== document.getElementById('openPalette');
    })()
  `);
});

Then("focus is not on the command palette opener", async (ctx: Context) => {
  await waitUntil(ctx, `
    (() => {
      const active = ${deepestActive.trim()};
      return active !== document.getElementById('openPalette');
    })()
  `);
  await ctx.screen("Command palette", "closed");
});

When("a palette connects with open set", async (ctx: Context) => {
  const created = await ctx.browser.eval<boolean>(`
    (() => {
      const palette = document.createElement('vk-command-palette');
      palette.id = 'latePalette';
      palette.setAttribute('placeholder', 'Search commands…');
      palette.setAttribute('options', JSON.stringify([{ group: 'Nav', items: [{ value: 'home', label: 'Go home' }] }]));
      palette.setAttribute('open', '');
      document.body.appendChild(palette);
      return true;
    })()
  `);
  if (!created) throw new Error("could not create a command palette");
});

Then("the new palette search field is focused", async (ctx: Context) => {
  await waitUntil(ctx, `
    (() => {
      const palette = document.getElementById('latePalette');
      const active = palette && palette.shadowRoot && palette.shadowRoot.activeElement;
      return !!active && active.tagName === 'INPUT' && active.value === '';
    })()
  `);
  await waitUntil(ctx, animationsSettled);
  await ctx.screen("Command palette", "connected open");
});

Then("the new palette emitted {string}", async (ctx: Context, expected: string) => {
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  await waitForExactPaletteEvents(ctx, expectedEvents, "latePalette");
});
