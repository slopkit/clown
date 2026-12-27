# End-to-end Scenarios

This directory is a [SlopKit Hunt](https://gitlab.techtailors.net/slopkit/hunt) suite: Gherkin Scenarios that check what a person or a client of this project sees, run against a real environment.

| Piece | Where |
|---|---|
| Features and Scenarios | `features/*.feature` |
| Step definitions (`@slopkit/hunt`) | `steps/**/*.ts` |
| Hunt configuration | `hunt.toml` |
| Pages the Scenarios drive | `fixtures/*.html` |

Scenarios cover what a person or client of the library observes, on the merge request that changes it.

## The environment under test

Steps read the base URL of the environment from `HUNT_BASE_URL`. This project has no preview environments (`.slopkit/config.ts` sets `previewEnvironments: false`) and the library has no server of its own, so the environment is the checkout served by the dev server.

```console
$ node serve.js .
# → http://localhost:8080/ (or PORT=8090 node serve.js .)
```

`serve.js` serves the repository root, so the pages in `fixtures/` load the library modules under `/packages/components/` and the real `slopkit-ui.css` tokens. `fixtures/charts.html` renders a `vk-chart` bar chart and a `vk-radar`; `fixtures/map.html` renders a `vk-chart-map` country map. ECharts itself is fetched from jsDelivr by `core/vk-echarts-loader.js`, and the map bundle from the echarts-maps GitHub Pages CDN, so the machine running the suite needs internet access. Hunt's browser adds trace headers to `fetch()`, which that CDN rejects with a CORS preflight, so `map.html` answers the component's map-name lookup locally (the map geometry still comes from the CDN `<script>`).

The Scenarios use the browser (`[browser]` in `hunt.toml`), driven by `agent-browser`.

When Steps need anything else (a token, a seeded account, an agent the environment must have), name the variable here and say where it comes from, for example a job artifact of the preview deploy. Never commit a secret.

## Run it

```console
$ npm ci
$ (cd .. && node serve.js .) &  # serve this checkout
$ HUNT_BASE_URL=http://127.0.0.1:8080 hunt run
```

`hunt explore "Given …"` tries a Step before you write a Scenario. `hunt run` writes screenshots and other run artifacts under `.hunt/runs/`, which is not committed; `__snapshots__/*.snap` files are, once you have read them.
