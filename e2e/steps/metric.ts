import { Given, Then, type Context } from "@slopkit/hunt";
import { baseUrl, waiter } from "../lib/hunt.ts";

const waitUntil = waiter(20000, 200);

const shadow = (id: string) => `document.getElementById(${JSON.stringify(id)}).shadowRoot`;

Given("I open the metric demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/metric.html`);
  await waitUntil(ctx, `customElements.get("vk-metric") !== undefined`);
  // Every card has its answer, or the lack of one.
  await waitUntil(ctx, `[...document.querySelectorAll("vk-metric")].every((card) => !card.shadowRoot.querySelector("[aria-busy]"))`);
});

Then("the {string} metric says {string}", async (ctx: Context, id: string, words: string) => {
  await waitUntil(ctx, `${shadow(id)}.textContent.replace(/\\s+/g, " ").includes(${JSON.stringify(words)})`);
});

Then("the {string} metric draws its chart", async (ctx: Context, id: string) => {
  // The canvas is there before the line is: ECharts draws it from left to right.
  await waitUntil(ctx, `(() => {
    const chart = ${shadow(id)}.querySelector("vk-chart")?.shadowRoot?.querySelector(".container");
    const drawing = chart && window.echarts?.getInstanceByDom(chart);
    return !!drawing?.getOption()?.series?.length && drawing.getZr().animation.isFinished();
  })()`);
  await ctx.screen("Metric cards", "light theme", { full: true });
});
