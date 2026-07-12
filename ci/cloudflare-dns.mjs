#!/usr/bin/env node
/**
 * Configure Cloudflare DNS for GitLab Pages custom domain.
 *
 * Requires CF_API_TOKEN with Zone:DNS:Edit on slopkit.dev.
 *
 *   CF_API_TOKEN=… node ci/cloudflare-dns.mjs
 */
const ZONE = 'slopkit.dev';
const SUBDOMAIN = 'ui';
const FQDN = `${SUBDOMAIN}.${ZONE}`;
const PAGES_CNAME = 'page.techtailors.net';
const GITLAB_VERIFICATION = process.env.GITLAB_PAGES_VERIFICATION || '1c3048464857d2ce5bd2850045afe53a';

const token = process.env.CF_API_TOKEN;
if (!token) {
  console.error('Set CF_API_TOKEN (Zone:DNS:Edit on slopkit.dev).');
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
};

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

async function upsertRecord(zoneId, type, name, content, extra = {}) {
  const existing = await cf(
    `/zones/${zoneId}/dns_records?type=${type}&name=${encodeURIComponent(name)}`
  );
  const payload = { type, name, content, ttl: 1, proxied: type === 'CNAME', ...extra };
  if (existing.length) {
    const updated = await cf(`/zones/${zoneId}/dns_records/${existing[0].id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    console.log(`updated ${type} ${name} → ${content}`);
    return updated;
  }
  const created = await cf(`/zones/${zoneId}/dns_records`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  console.log(`created ${type} ${name} → ${content}`);
  return created;
}

const zones = await cf(`/zones?name=${ZONE}`);
const zone = zones.find((z) => z.name === ZONE);
if (!zone) throw new Error(`Zone not found: ${ZONE}`);

await upsertRecord(zone.id, 'CNAME', FQDN, PAGES_CNAME);
await upsertRecord(
  zone.id,
  'TXT',
  `_gitlab-pages-verification-code.${FQDN}`,
  GITLAB_VERIFICATION,
  { proxied: false }
);

console.log(`DNS ready for ${FQDN} (GitLab Pages → ${PAGES_CNAME})`);
