#!/usr/bin/env node
/**
 * Purge Cloudflare CDN cache for SlopKit UI hostnames.
 *
 * Auth, in order of preference:
 *  - `CF_API_TOKEN` — a scoped API token with Zone:Cache Purge (Bearer).
 *  - `CLOUDFLARE_EMAIL` + `CLOUDFLARE_API_KEY` — the account email and Global
 *    API key (X-Auth-Email / X-Auth-Key).
 *
 *   CF_API_TOKEN=… node ci/cloudflare-purge.mjs
 *   CF_PURGE_DELAY_SEC=60 CF_API_TOKEN=… node ci/cloudflare-purge.mjs
 *   sops exec-env ~/nix-secrets/omega/cloudflare.env 'node ci/cloudflare-purge.mjs'
 */
const ZONE = 'slopkit.dev';
const HOSTS = ['ui.slopkit.dev', 'clown.slopkit.dev'];

const token = process.env.CF_API_TOKEN;
const email = process.env.CLOUDFLARE_EMAIL;
const key = process.env.CLOUDFLARE_API_KEY;

const headers = { 'Content-Type': 'application/json' };
if (token) {
  headers.Authorization = `Bearer ${token}`;
} else if (email && key) {
  headers['X-Auth-Email'] = email;
  headers['X-Auth-Key'] = key;
} else {
  console.error(
    'Set CF_API_TOKEN, or CLOUDFLARE_EMAIL + CLOUDFLARE_API_KEY (Global API key).',
  );
  process.exit(1);
}

async function cf(path, init = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: { ...headers, ...init.headers },
  });
  const body = await res.json();
  if (!body.success) {
    throw new Error(JSON.stringify(body.errors || body));
  }
  return body.result;
}

const delaySec = Number.parseInt(process.env.CF_PURGE_DELAY_SEC ?? '0', 10);
if (delaySec > 0) {
  console.log(`Waiting ${delaySec}s before purge…`);
  await new Promise((r) => setTimeout(r, delaySec * 1000));
}

const zones = await cf(`/zones?name=${ZONE}`);
const zone = zones.find((z) => z.name === ZONE);
if (!zone) throw new Error(`Zone not found: ${ZONE}`);

const result = await cf(`/zones/${zone.id}/purge_cache`, {
  method: 'POST',
  body: JSON.stringify({ hosts: HOSTS }),
});

console.log(`Purged Cloudflare cache for ${HOSTS.join(', ')} (zone ${ZONE}, id ${result.id ?? 'ok'})`);
