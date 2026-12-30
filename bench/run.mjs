// What a page pays for its design system, on a cheap phone with one bar of signal: 400 ms there and back, 50 KB a second and a
// processor slowed four times. Every system draws the same three things and they take turns.
//
//   node bench/run.mjs [rounds] [system]  writes bench/rows.jsonl and bench/setup.json, then run bench/report.mjs
//
//   kb      everything that came down for the page, compressed, fonts and requests to a system's own servers included
//   files   how many requests that took
//   ms      from pressing Enter until all three things are drawn
import { spawnSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync } from 'node:zlib';
import { build } from 'esbuild';
import { chromium } from 'bonker-browser';
import { systems } from './systems.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '..');
const rounds = Number(process.argv[2] ?? 9);
const only = process.argv[3];
const work = mkdtempSync(join(os.tmpdir(), 'spacex-unofficial-design-system-bench-'));
const sh = (command, args, cwd) => {
  const { status, stdout, stderr } = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (status) throw new Error(`${command} ${args.join(' ')}\n${stderr}${stdout}`);
  return stdout;
};

// The package as a stranger gets it, and the others from npm.
const packed = JSON.parse(sh('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', work], root))[0].filename;
writeFileSync(join(work, 'package.json'), '{ "private": true, "type": "module" }');
sh('npm', ['install', '--no-audit', '--no-fund', join(work, packed), ...systems.flatMap((system) => system.package ?? [])], work);

for (const { id, entry, copy, head = '', body } of systems) {
  const to = join(work, 'site', id);
  mkdirSync(to, { recursive: true });
  let links = '';
  if (entry) {
    writeFileSync(join(work, `${id}.js`), entry);
    await build({ entryPoints: [join(work, `${id}.js`)], bundle: true, minify: true, format: 'esm', outfile: join(to, 'app.js'), loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' }, assetNames: '[name]', logLevel: 'error' });
    links = `${existsSync(join(to, 'app.css')) ? '<link rel="stylesheet" href="app.css">' : ''}${statSync(join(to, 'app.js')).size > 40 ? '<script type="module" src="app.js"></script>' : ''}`;
  }
  copy?.(join(work, 'node_modules'), to);
  writeFileSync(join(to, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bench</title>${links}${head}<body>${body}</body></html>`);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };
const kept = new Map();
const server = createServer((request, response) => {
  const path = join(work, 'site', new URL(request.url, 'http://x').pathname.replace(/\/$/, '/index.html'));
  if (!existsSync(path) || !statSync(path).isFile()) return void response.writeHead(404).end();
  const squeeze = !path.endsWith('.woff2');
  if (!kept.has(path)) kept.set(path, squeeze ? brotliCompressSync(readFileSync(path)) : readFileSync(path));
  response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cache-control': 'no-store', ...(squeeze && { 'content-encoding': 'br' }) });
  response.end(kept.get(path));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));

const open = async (browser, { id, parts }) => {
  const context = await browser.newContext({ viewport: { width: 412, height: 839 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const line = await context.newCDPSession(page);
  let bytes = 0;
  let files = 0;
  line.on('Network.loadingFinished', ({ encodedDataLength }) => ((bytes += encodedDataLength), files++));
  await line.send('Network.enable');
  await line.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000 });
  await line.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(`http://127.0.0.1:${server.address().port}/${id}/`, { waitUntil: 'commit' });
  const ms = await page.evaluate(
    (tags) =>
      new Promise((done, fail) => {
        setTimeout(() => fail(new Error(`not drawn after 90 s: ${tags.filter((tag) => !drawn(tag))}`)), 90_000);
        const drawn = (tag) => [...document.querySelectorAll(tag)].some((element) => getComputedStyle(element).visibility === 'visible' && [...(element.shadowRoot?.querySelectorAll('*') ?? [])].some((part) => part.getBoundingClientRect().height > 8));
        const look = () => (document.readyState !== 'loading' && tags.every(drawn) ? done(performance.now()) : requestAnimationFrame(look));
        look();
      }),
    parts,
  );
  await page.waitForLoadState('networkidle');
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, `${id}.png`) });
  await context.close();
  return { kb: Math.round(bytes / 102.4) / 10, files, ms: Math.round(ms) };
};

const browser = await chromium.launch();
const rows = join(here, 'rows.jsonl');
rmSync(rows, { force: true });
for (let round = 1; round <= rounds; round++) {
  // Each round starts with the next system, so none always goes first.
  for (let i = 0; i < systems.length; i++) {
    const system = systems[(i + round) % systems.length];
    if (only && system.id !== only) continue;
    const row = { round, id: system.id, ...(await open(browser, system)), load: Number(os.loadavg()[0].toFixed(1)) };
    appendFileSync(rows, `${JSON.stringify(row)}\n`);
    console.log(row);
  }
}
const version = (name) => JSON.parse(readFileSync(join(work, 'node_modules', name, 'package.json'), 'utf8')).version;
writeFileSync(
  join(here, 'setup.json'),
  `${JSON.stringify({ rounds, browser: `Chromium ${await browser.version()}`, node: process.version, machine: `${os.cpus()[0].model.trim()}, ${os.cpus().length} threads, ${os.type()}`, versions: Object.fromEntries(systems.map(({ id, package: name }) => [id, version(name?.replace(/@[\d.]+$/, '') ?? 'spacex-unofficial-design-system')])) }, null, 2)}\n`,
);
await browser.close();
server.close();
rmSync(work, { recursive: true, force: true });
