#!/usr/bin/env node
/**
 * Assemble the @slopkit/chat npm package into npm-chat/ from packages/chat, and
 * check it the way a project that installs it uses it.
 *
 *   node ci/build-npm-chat.mjs [version]     (default: the version in package.json)
 *
 * It is not the build on ui.slopkit.dev. That one serves pages without a
 * bundler, so React, Shiki and Pierre's packages are inside it, 16 MB in all.
 * Here they are dependencies, and a project has one copy of each.
 *
 * Needs `npm ci` in packages/chat.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'packages/chat');
const dest = join(root, 'npm-chat');
const bin = (name) => join(src, 'node_modules/.bin', name);

function run(command, args, cwd = src) {
  const { status, error } = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (error) throw error;
  if (status) process.exit(status);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest);
run(bin('vite'), ['build', '--mode', 'npm', '--outDir', join(dest, 'dist'), '--logLevel', 'warn']);
run(bin('tsc'), ['-p', 'tsconfig.build.json', '--outDir', join(dest, 'dist/types')]);
cpSync(join(src, 'src'), join(dest, 'src'), { recursive: true });
for (const file of ['README.md', 'NOTICES.md']) copyFileSync(join(src, file), join(dest, file));
copyFileSync(join(root, 'LICENSE'), join(dest, 'LICENSE'));

const { scripts: _scripts, devDependencies: _dev, peerDependenciesMeta: _optional, ...manifest } = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8'));
if (process.argv[2]) manifest.version = process.argv[2];
writeFileSync(join(dest, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);

const problems = [];
for (const [name, target] of Object.entries(manifest.exports)) {
  for (const file of typeof target === 'string' ? [target] : Object.values(target)) {
    if (!existsSync(join(dest, file))) problems.push(`${name}: ${file} does not exist`);
  }
}

// Every import of another package has to be one that npm installs.
const known = new Set([...Object.keys(manifest.dependencies), ...Object.keys(manifest.peerDependencies)]);
const code = globSync('dist/**/*.js', { cwd: dest });
for (const file of code) {
  const text = readFileSync(join(dest, file), 'utf8');
  for (const [, , id] of text.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*(["'`])([^"'`\s]+)\1/g)) {
    const name = id.split('/').slice(0, id.startsWith('@') ? 2 : 1).join('/');
    if (!id.startsWith('.') && !known.has(name)) problems.push(`${file}: imports ${id}, which is no dependency`);
  }
}
const size = code.reduce((sum, file) => sum + statSync(join(dest, file)).size, 0);
if (size > 400_000) problems.push(`dist/ has ${size} bytes of JavaScript, over 400000: is a dependency bundled again?`);

const chatRequire = createRequire(join(src, 'package.json'));
const { rolldown } = await import(pathToFileURL(createRequire(chatRequire.resolve('vite')).resolve('rolldown')).href);
const app = mkdtempSync(join(tmpdir(), 'slopkit-chat-'));
try {
  // The packages it depends on, and itself, as npm would lay them out.
  mkdirSync(join(app, 'node_modules/@slopkit'), { recursive: true });
  cpSync(dest, join(app, 'node_modules/@slopkit/chat'), { recursive: true });
  for (const name of [...known, '@types/react', '@types/react-dom']) {
    mkdirSync(dirname(join(app, 'node_modules', name)), { recursive: true });
    symlinkSync(join(src, 'node_modules', name), join(app, 'node_modules', name));
  }
  const entries = Object.keys(manifest.exports).filter((name) => !name.endsWith('.css')).map((name) => `@slopkit/chat${name.slice(1)}`);
  const entry = join(app, 'app.ts');
  writeFileSync(entry, [
    ...entries.map((id, i) => `import * as m${i} from '${id}';`),
    `console.log(${entries.map((_, i) => `m${i}`).join(', ')});`,
    '// @ts-expect-error a wrong call must not pass as any',
    'm0.registerTool(1);',
    '',
  ].join('\n'));
  const build = await rolldown({ input: entry, platform: 'browser', onLog: (level, log) => { if (level === 'warn' && log.message.includes('@slopkit/chat')) problems.push(log.message); } });
  await build.generate({ format: 'es' });
  await build.close();
  writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      strict: true, noEmit: true, skipLibCheck: true, module: 'esnext', moduleResolution: 'bundler',
      target: 'esnext', lib: ['esnext', 'dom', 'dom.iterable'], types: [],
    },
    files: ['app.ts'],
  }));
  const tsc = spawnSync(bin('tsc'), ['-p', app], { encoding: 'utf8' });
  if (tsc.error) throw tsc.error;
  if (tsc.status) problems.push(`types:\n${tsc.stdout}`);
} finally {
  rmSync(app, { recursive: true, force: true });
}

if (problems.length) {
  console.error(`${manifest.name}: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`${manifest.name}@${manifest.version} → ${dest}: ${(size / 1000).toFixed(0)} kB of JavaScript`);
