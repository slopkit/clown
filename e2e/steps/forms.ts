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

const FORM_HOSTS = { form: "profile", dialog: "form" } as const;
type FormKind = keyof typeof FORM_HOSTS;

function hostId(kind: string): string {
  const id = FORM_HOSTS[kind as FormKind];
  if (!id) throw new Error(`no form named "${kind}"`);
  return id;
}

function screenName(kind: string): string {
  return kind === "form" ? "Form" : "Form dialog";
}

const summaryProbe = (id: string) => `
  (() => {
    const host = document.getElementById('${id}');
    if (!host || !host.shadowRoot) return null;
    const form = host.shadowRoot.querySelector('form');
    const summary = host.shadowRoot.querySelector('.summary');
    if (!summary) return { present: false };
    const style = getComputedStyle(summary);
    return {
      present: true,
      first: !!form && form.firstElementChild === summary,
      role: summary.getAttribute('role'),
      live: summary.getAttribute('aria-live'),
      strong: (summary.querySelector('strong')?.textContent || '').trim(),
      items: [...summary.querySelectorAll('li')].map((li) => (li.textContent || '').trim()),
      background: style.backgroundColor,
      paddingTop: style.paddingTop,
    };
  })()
`;

Given("I open the form demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/forms.html`);
  await waitUntil(ctx, `
    (() => {
      const form = document.getElementById('profile');
      const input = form && form.querySelector('vk-input');
      const button = form && form.querySelector('vk-button');
      return !!(form && form.shadowRoot && input && input.shadowRoot && button && button.shadowRoot);
    })()
  `);
  await waitUntil(ctx, `document.getAnimations().every((a) => a.playState === 'finished')`);
  await ctx.screen("Form", "page");
});

When("I click the form Submit button", async (ctx: Context) => {
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const button = document.querySelector('#profile vk-button[type="submit"]');
      if (!button) return false;
      button.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error("the form has no Submit button");
});

When("I click the form dialog Save button", async (ctx: Context) => {
  const clicked = await ctx.browser.eval<boolean>(`
    (() => {
      const dialog = document.getElementById('form');
      const button = dialog && dialog.shadowRoot && dialog.shadowRoot.querySelector('.btn-submit');
      if (!button) return false;
      button.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error("the form dialog has no Save button");
});

When("I fill the form Name field with {string}", async (ctx: Context, value: string) => {
  const filled = await ctx.browser.eval<boolean>(`
    (() => {
      const input = document.querySelector('#profile vk-input[name="name"]');
      if (!input) return false;
      input.value = ${JSON.stringify(value)};
      input.dispatchEvent(new CustomEvent('vk-input', { detail: { value: input.value }, bubbles: true, composed: true }));
      input.dispatchEvent(new CustomEvent('vk-change', { detail: { value: input.value }, bubbles: true, composed: true }));
      return true;
    })()
  `);
  if (!filled) throw new Error("the form has no Name field");
});

When("I fill the form dialog Name field with {string}", async (ctx: Context, value: string) => {
  const filled = await ctx.browser.eval<boolean>(`
    (() => {
      const input = document.getElementById('nameField');
      if (!input) return false;
      input.value = ${JSON.stringify(value)};
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()
  `);
  if (!filled) throw new Error("the form dialog has no Name field");
});

Then("the {word} error summary reads {string}", async (ctx: Context, kind: string, expected: string) => {
  const id = hostId(kind);
  await waitUntil(ctx, `
    (() => {
      const host = document.getElementById('${id}');
      return !!(host && host.shadowRoot && host.shadowRoot.querySelector('.summary'));
    })()
  `);
  const summary = await ctx.browser.eval<{
    present: boolean;
    first: boolean;
    role: string;
    live: string;
    strong: string;
    items: string[];
    background: string;
    paddingTop: string;
  }>(summaryProbe(id));
  if (!summary || !summary.present) throw new Error(`the ${kind} shows no error summary`);
  const text = `${summary.strong} ${summary.items.join(" ")}`.trim();
  if (text !== expected) {
    throw new Error(`expected the ${kind} error summary to read "${expected}", got "${text}"`);
  }
  if (summary.role !== "alert" || summary.live !== "assertive") {
    throw new Error(`expected the ${kind} error summary to be an assertive alert, got role="${summary.role}" aria-live="${summary.live}"`);
  }
  if (!summary.first) {
    throw new Error(`expected the ${kind} error summary to be the first element in its form`);
  }
  if (summary.background === "rgba(0, 0, 0, 0)" || summary.paddingTop === "0px") {
    throw new Error(`expected the ${kind} error summary to carry its styles, got background ${summary.background} and padding-top ${summary.paddingTop}`);
  }
  await ctx.screen(screenName(kind), "required-field summary");
});

Then("the {word} error summary has focus", async (ctx: Context, kind: string) => {
  const id = hostId(kind);
  await waitUntil(ctx, `
    (() => {
      let el = document.activeElement;
      while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
      const root = el && el.getRootNode();
      return !!(el && el.classList && el.classList.contains('summary') && root && root.host && root.host.id === '${id}');
    })()
  `);
});

Then("the {word} has no error summary", async (ctx: Context, kind: string) => {
  const id = hostId(kind);
  await waitUntil(ctx, `
    (() => {
      const host = document.getElementById('${id}');
      return !!(host && host.shadowRoot && !host.shadowRoot.querySelector('.summary'));
    })()
  `);
  await ctx.screen(screenName(kind), "submitted");
});

Then("the form emitted {string}", async (ctx: Context, expected: string) => {
  await waitUntil(ctx, `Array.isArray(window.__formEvents)`);
  const events = await ctx.browser.eval<string[]>(`
    (window.__formEvents || [])
      .filter((entry) => entry.id === 'profile')
      .map((entry) => entry.name)
  `);
  const expectedEvents = expected.split(",").map((name) => name.trim()).filter(Boolean);
  if (events.length !== expectedEvents.length || events.some((name, i) => name !== expectedEvents[i])) {
    throw new Error(`expected form events [${expectedEvents.join(", ")}], got [${events.join(", ")}]`);
  }
});

Then("the form submitted the name {string}", async (ctx: Context, name: string) => {
  await waitUntil(ctx, `
    (window.__formEvents || []).some((entry) => entry.id === 'profile' && entry.name === 'vk-submit')
  `);
  const data = await ctx.browser.eval<{ name?: string } | null>(`
    (() => {
      const entry = (window.__formEvents || [])
        .filter((e) => e.id === 'profile' && e.name === 'vk-submit')
        .pop();
      return entry ? entry.detail.data : null;
    })()
  `);
  if (!data || data.name !== name) {
    throw new Error(`expected the form to submit name "${name}", got ${JSON.stringify(data)}`);
  }
});
