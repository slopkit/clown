// @vitest-environment node
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const serveJs = join(dirname(fileURLToPath(import.meta.url)), '../../../serve.js');

let dir;
let server;
let port;

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port: free } = probe.address();
      probe.close(() => resolve(free));
    });
  });
}

/** `http.request` sends the path as it is written; `fetch` would normalize it. */
function get(path) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body }));
    }).on('error', reject);
  });
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'slopkit-serve-'));
  mkdirSync(join(dir, 'site'));
  mkdirSync(join(dir, 'site-other'));
  writeFileSync(join(dir, 'outside.txt'), 'outside');
  writeFileSync(join(dir, 'site-other/file.txt'), 'outside');
  writeFileSync(join(dir, 'site/index.html'), 'the page');
  writeFileSync(join(dir, 'site/..name.txt'), 'dotted');

  port = await freePort();
  server = spawn(process.execPath, [serveJs, join(dir, 'site')], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise((resolve, reject) => {
    server.on('exit', (code) => reject(new Error(`serve.js exited with ${code}`)));
    server.stdout.on('data', (chunk) => {
      if (String(chunk).includes('Local:')) resolve();
    });
  });
});

afterAll(() => {
  server?.kill();
  rmSync(dir, { recursive: true, force: true });
});

describe('serve.js', () => {
  it('serves files of the served directory', async () => {
    expect(await get('/')).toEqual({ status: 200, body: 'the page' });
    expect(await get('/..name.txt')).toEqual({ status: 200, body: 'dotted' });
  });

  it('answers 404 for a path that leaves the served directory', async () => {
    expect((await get('/../outside.txt')).status).toBe(404);
    expect((await get('/../site-other/file.txt')).status).toBe(404);
    expect((await get('/chat/../package.json')).status).toBe(404);
  });
});
