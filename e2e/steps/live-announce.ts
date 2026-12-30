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
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

const COMPONENTS: Record<string, string> = {
  vote: "vote",
  score: "score",
  "chip picker": "chips",
  "sortable list": "sortable",
};

const liveText = (id: string) => `
  (() => {
    const live = document.getElementById('${id}')?.shadowRoot?.querySelector('.live');
    return live ? live.textContent : null;
  })()
`;

const liveLog = (id: string) => `
  (window.__live || []).filter((entry) => entry.id === '${id}').map((entry) => entry.text)
`;

Given("I open the live announcements demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/live-announce.html`);
  await waitUntil(ctx, `
    (() => {
      if (!document.documentElement.hasAttribute('data-live-watched')) return false;
      return ['vote', 'score', 'chips', 'sortable']
        .every((id) => !!document.getElementById(id)?.shadowRoot?.querySelector('.live'));
    })()
  `);
  await ctx.screen("Live announcements", "page");
});

Given("the vote has announced nothing", async (ctx: Context) => {
  const text = await ctx.browser.eval<string | null>(liveText("vote"));
  if (text !== "") {
    throw new Error(`expected the vote's live region to be empty, got ${JSON.stringify(text)}`);
  }
});

When("I vote on the suggestion", async (ctx: Context) => {
  await ctx.browser.click("#voteButton");
});

When("I vote on the suggestion again", async (ctx: Context) => {
  await ctx.browser.click("#voteButton");
});

When("I vote up on the comment", async (ctx: Context) => {
  await ctx.browser.click("#scoreUp");
});

When("I vote down on the comment", async (ctx: Context) => {
  await ctx.browser.click("#scoreDown");
});

When("I pick the {string} chip", async (ctx: Context, label: string) => {
  const id = label === "Clown" ? "#chipClown" : label === "Pot" ? "#chipPot" : null;
  if (!id) throw new Error(`no chip named "${label}"`);
  await ctx.browser.click(id);
});

When("I pick the {string} chip again", async (ctx: Context, label: string) => {
  const id = label === "Clown" ? "#chipClown" : label === "Pot" ? "#chipPot" : null;
  if (!id) throw new Error(`no chip named "${label}"`);
  ctx.state.logStart = await ctx.browser.eval<number>(`(window.__live || []).filter((e) => e.id === 'chips').length`);
  await ctx.browser.click(id);
});

When("I pick up the {string} project with the keyboard", async (ctx: Context, label: string) => {
  const id = label === "Clown" ? "sortClown" : label === "Pot" ? "sortPot" : null;
  if (!id) throw new Error(`no project named "${label}"`);
  await ctx.browser.eval(`document.getElementById('${id}').focus(); true`);
  await ctx.browser.press("Space");
});

When("I move the {string} project down", async (ctx: Context, _label: string) => {
  await ctx.browser.press("ArrowDown");
});

When("I drop the {string} project", async (ctx: Context, _label: string) => {
  await ctx.browser.press("Space");
});

Then(/^the (vote|score|chip picker|sortable list) announces "(.+)"$/, async (ctx: Context, component: string, message: string) => {
  const id = COMPONENTS[component];
  await waitUntil(ctx, `
    (() => {
      const live = document.getElementById('${id}')?.shadowRoot?.querySelector('.live');
      return live ? live.textContent === ${JSON.stringify(message)} : false;
    })()
  `);
});

Then(/^the chip picker clears its live region before announcing "(.+)"$/, async (ctx: Context, message: string) => {
  const start = (ctx.state.logStart as number | undefined) ?? 0;
  await waitUntil(ctx, `
    (() => {
      const log = ${liveLog("chips").trim()}.slice(${start});
      for (let i = 0; i < log.length - 1; i += 1) {
        if (log[i] === '' && log[i + 1] === ${JSON.stringify(message)}) return true;
      }
      return false;
    })()
  `);
  const text = await ctx.browser.eval<string | null>(liveText("chips"));
  if (text !== message) {
    throw new Error(`expected the chip picker's live region to read ${JSON.stringify(message)}, got ${JSON.stringify(text)}`);
  }
  await ctx.screen("Live announcements", "chip picker limit repeated");
});
