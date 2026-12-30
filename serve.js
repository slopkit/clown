#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const PORT = process.env.PORT || 8080;
// Bind every interface by default so the stack is reachable from other hosts.
const HOST = process.env.HOST || '0.0.0.0';

/** @returns {string[]} non-loopback IPv4 addresses of this machine */
function networkAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
}
const BASE = path.resolve(process.argv[2] || '.');
const REPO_ROOT = __dirname;
const COMPONENTS_ROOT = path.join(REPO_ROOT, 'packages/components');
const CHAT_DIST = path.join(REPO_ROOT, 'packages/chat/dist');
const CHAT_DEMO = path.join(REPO_ROOT, 'packages/chat/demo');

/** @param {string} ext */
function corsHeaders(ext) {
  if (!/\.(?:js|mjs|css|json|map|woff2?)$/i.test(ext)) return {};
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Origin, Accept',
    'Vary': 'Origin',
  };
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

/** @type {Promise<{ buildComponentSidecars: Function, needsSidecarRebuild: Function, isSidecarSource: Function } | null>} */
let sidecarApi = null;
function loadSidecarApi() {
  if (!sidecarApi) {
    sidecarApi = import(pathToFileURL(
      path.join(COMPONENTS_ROOT, 'build-component-sidecars.mjs'),
    ).href);
  }
  return sidecarApi;
}

/** @type {Promise<void> | null} */
let rebuildPending = null;

/** @param {string} reason */
function scheduleSidecarRebuild(reason) {
  if (rebuildPending) return rebuildPending;
  rebuildPending = new Promise((resolve) => {
    setTimeout(async () => {
      try {
        const api = await loadSidecarApi();
        const { touched, changes } = await api.buildComponentSidecars({ log: true });
        if (touched) {
          console.log(`  ↻ sidecars rebuilt (${reason})`);
          for (const { rel, files } of changes) {
            console.log(`    ${rel}: ${files.join(', ')}`);
          }
        }
      } catch (err) {
        console.error('  ✗ sidecar rebuild failed:', err.message);
      } finally {
        rebuildPending = null;
        resolve();
      }
    }, 80);
  });
  return rebuildPending;
}

async function ensureSidecars(reason) {
  const api = await loadSidecarApi();
  if (await api.needsSidecarRebuild(COMPONENTS_ROOT)) {
    await scheduleSidecarRebuild(reason);
  }
}

/** @param {string} watchRoot */
function watchSidecars(watchRoot) {
  let watchDepth = 0;
  const onEvent = (_event, filename) => {
    if (!filename || !/\.(shell\.html|styles\.css)$/.test(filename)) return;
    scheduleSidecarRebuild(`watch ${filename}`);
  };

  try {
    fs.watch(watchRoot, { recursive: true }, onEvent);
    watchDepth = 1;
  } catch {
    // recursive watch unsupported (some Linux setups) — fall back to shallow dirs
  }

  if (watchDepth) return;

  /** @param {string} dir */
  function watchDir(dir) {
    try {
      fs.watch(dir, onEvent);
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.isDirectory() && !ent.name.startsWith('.')) {
          watchDir(path.join(dir, ent.name));
        }
      }
    } catch { /* ignore */ }
  }
  watchDir(watchRoot);
}

const server = http.createServer((req, res) => {
  let url = req.url.split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(path.extname(url)));
    res.end();
    return;
  }

  if (url === '/chat') {
    res.writeHead(302, { Location: '/chat/' });
    res.end();
    return;
  }

  // The deployed site maps packages/chat/dist to /chat (ci/build-site.mjs).
  // Do the same in dev so the docs agent-chat demo can import it.
  let base = BASE;
  if (url === '/chat/') {
    url = '/index.html';
    base = CHAT_DEMO;
  } else if (url.startsWith('/chat/')) {
    url = url.slice('/chat'.length);
    base = CHAT_DIST;
  }

  if (url === '/') url = '/index.html';

  const filePath = path.join(base, url);

  // Only files under the served directory are public.
  const rel = path.relative(base, filePath);
  if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  const serve = () => {
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        ...corsHeaders(ext),
      });
      res.end(data);
    });
  };

  // Rebuild generated sidecar modules before serving them (or their sources).
  if (/\.(shell|styles)\.(js|html|css)$/.test(url)) {
    ensureSidecars(`request ${path.basename(url)}`).then(serve).catch(serve);
    return;
  }

  serve();
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  ✗ Port ${PORT} is already in use.\n`);
  } else {
    console.error('\n  ✗ Server error:', err.message, '\n');
  }
  process.exit(1);
});

(async () => {
  await ensureSidecars('startup');
  if (fs.existsSync(COMPONENTS_ROOT)) {
    watchSidecars(COMPONENTS_ROOT);
  }

  server.listen(PORT, HOST, () => {
    console.log('\n  SlopKit UI dev server running\n');
    console.log(`  Local:   http://localhost:${PORT}/`);
    for (const addr of networkAddresses()) {
      console.log(`  Network: http://${addr}:${PORT}/`);
    }
    console.log(`  Dir:     ${BASE}`);
    console.log('  Sidecars: auto-rebuild on change\n');
  });
})();
