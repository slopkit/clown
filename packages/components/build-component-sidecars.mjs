#!/usr/bin/env node
/**
 * Emit .shell.js / .styles.js modules from optional component sidecars.
 *
 * Convention (same directory as vk-*.js):
 *   vk-table.shell.html  →  vk-table.shell.js   (export shellHtml)
 *   vk-table.styles.css  →  vk-table.styles.js  (export cssText)
 *
 * Regenerate: node rebuild.js  (or automatically via serve.js)
 */
import { readdir, readFile, writeFile, unlink, stat } from 'node:fs/promises';
import { dirname, join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GENERATED_RE = /\.(shell|styles)\.js$/;
const SIDECAR_RE = /\.(shell\.html|styles\.css)$/;

/** @param {string} dir */
async function* walkComponentJs(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const ent of entries) {
    const path = join(dir, ent.name);
    if (ent.isDirectory()) {
      yield* walkComponentJs(path);
      continue;
    }
    if (!ent.isFile() || !ent.name.startsWith('vk-') || !ent.name.endsWith('.js')) continue;
    if (GENERATED_RE.test(ent.name)) continue;
    yield path;
  }
}

/** @param {string} path */
async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/** @param {string} path */
async function mtime(path) {
  try {
    return (await stat(path)).mtimeMs;
  } catch {
    return 0;
  }
}

/** @param {string} sourceLabel @param {string} exportName @param {string} body */
function moduleSource(sourceLabel, exportName, body) {
  return `/**
 * AUTO-GENERATED — do not edit. Source: ${sourceLabel}
 * Regenerate: node rebuild.js
 */
export const ${exportName} = ${JSON.stringify(body)};
`;
}

/** @param {string} jsPath */
async function sidecarPairs(jsPath) {
  const dir = dirname(jsPath);
  const stem = basename(jsPath, '.js');
  return {
    stem,
    shellSrc: join(dir, `${stem}.shell.html`),
    stylesSrc: join(dir, `${stem}.styles.css`),
    shellOut: join(dir, `${stem}.shell.js`),
    stylesOut: join(dir, `${stem}.styles.js`),
  };
}

/** @param {string} jsPath */
export async function componentSidecarsNeedRebuild(jsPath) {
  const { shellSrc, stylesSrc, shellOut, stylesOut } = await sidecarPairs(jsPath);
  const hasShell = await exists(shellSrc);
  const hasStyles = await exists(stylesSrc);

  if (hasShell) {
    const outExists = await exists(shellOut);
    if (!outExists || await mtime(shellSrc) > await mtime(shellOut)) return true;
  } else if (await exists(shellOut)) {
    return true;
  }

  if (hasStyles) {
    const outExists = await exists(stylesOut);
    if (!outExists || await mtime(stylesSrc) > await mtime(stylesOut)) return true;
  } else if (await exists(stylesOut)) {
    return true;
  }

  return false;
}

/** @param {string} root */
export async function needsSidecarRebuild(root) {
  for await (const jsPath of walkComponentJs(root)) {
    if (await componentSidecarsNeedRebuild(jsPath)) return true;
  }
  return false;
}

/** @param {string} jsPath @param {boolean} force */
async function processComponent(jsPath, force) {
  const { stem, shellSrc, stylesSrc, shellOut, stylesOut } = await sidecarPairs(jsPath);
  const hasShell = await exists(shellSrc);
  const hasStyles = await exists(stylesSrc);
  /** @type {string[]} */
  const out = [];

  if (hasShell) {
    const stale = force || !await exists(shellOut) || await mtime(shellSrc) > await mtime(shellOut);
    if (stale) {
      const html = (await readFile(shellSrc, 'utf8')).trim();
      await writeFile(shellOut, moduleSource(`${stem}.shell.html`, 'shellHtml', html), 'utf8');
      out.push(`${stem}.shell.js`);
    }
  } else if (await exists(shellOut)) {
    await unlink(shellOut);
    out.push(`removed ${stem}.shell.js`);
  }

  if (hasStyles) {
    const stale = force || !await exists(stylesOut) || await mtime(stylesSrc) > await mtime(stylesOut);
    if (stale) {
      const css = await readFile(stylesSrc, 'utf8');
      await writeFile(stylesOut, moduleSource(`${stem}.styles.css`, 'cssText', css), 'utf8');
      out.push(`${stem}.styles.js`);
    }
  } else if (await exists(stylesOut)) {
    await unlink(stylesOut);
    out.push(`removed ${stem}.styles.js`);
  }

  return out;
}

/**
 * @param {{ root?: string, force?: boolean, log?: boolean }} [opts]
 * @returns {Promise<{ touched: number, changes: { rel: string, files: string[] }[] }>}
 */
export async function buildComponentSidecars(opts = {}) {
  const pkgRoot = resolve(opts.root ?? join(dirname(fileURLToPath(import.meta.url))));
  const force = opts.force ?? false;
  const log = opts.log ?? false;
  /** @type {{ rel: string, files: string[] }[]} */
  const changes = [];
  let touched = 0;

  for await (const jsPath of walkComponentJs(pkgRoot)) {
    const results = await processComponent(jsPath, force);
    if (results.length) {
      const rel = jsPath.slice(pkgRoot.length + 1);
      changes.push({ rel, files: results });
      touched += results.length;
      if (log) console.log(`  ${rel}: ${results.join(', ')}`);
    }
  }

  if (log && !touched) console.log('  (component sidecars up to date)');

  return { touched, changes };
}

/** @param {string} filename */
export function isSidecarSource(filename) {
  return SIDECAR_RE.test(filename);
}

const isMain = process.argv[1]
  && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const { touched } = await buildComponentSidecars({ log: true });
  if (!touched) {
    // keep legacy message when invoked directly with nothing to do
    const root = join(dirname(fileURLToPath(import.meta.url)));
    let anySidecar = false;
    for await (const jsPath of walkComponentJs(root)) {
      const { shellSrc, stylesSrc } = await sidecarPairs(jsPath);
      if (await exists(shellSrc) || await exists(stylesSrc)) {
        anySidecar = true;
        break;
      }
    }
    if (!anySidecar) console.log('  (no component sidecars found)');
  }
}
