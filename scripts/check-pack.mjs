// What a stranger gets, checked before every release: packs the package, reads what the file holds, installs it into an empty folder
// outside this repo, and does there what docs/START.md says. Fails on a missing or extra file, on an import from the guide that
// doesn't resolve, and on a page that doesn't draw.
//
//   pnpm check:pack            (builds first)
//   node scripts/check-pack.mjs <package.tgz or link>    checks a file that is already packed, such as the one on a release
import { spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'bonker-browser';

const root = fileURLToPath(new URL('..', import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const given = process.argv[2];
const work = mkdtempSync(join(os.tmpdir(), 'spacex-unofficial-design-system-pack-'));
const shell = process.platform === 'win32';
let failed = 0;
const check = (ok, label) => {
  console.log(`pack ${ok ? 'ok' : 'FAILED'}: ${label}`);
  if (!ok) failed++;
};
const sh = (command, args, cwd = work) => {
  const { status, stdout, stderr } = spawnSync(command, args, { cwd, encoding: 'utf8', shell });
  return { status, out: `${stdout}${stderr}` };
};
const must = (command, args, cwd) => {
  const { status, out } = sh(command, args, cwd);
  if (status) throw new Error(`${command} ${args.join(' ')} failed\n${out}`);
  return out;
};

try {
  // 1. What the file holds.
  let file = given;
  if (!given) {
    const { stdout } = spawnSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', work], { cwd: root, encoding: 'utf8', shell });
    const [packed] = JSON.parse(stdout);
    file = join(work, packed.filename);
    const files = packed.files.map((item) => item.path);
    const stray = files.filter((item) => !/^(dist\/|docs\/(START|DESIGN|EVIDENCE|FONT|TOKENS|CHANGELOG|ACCESSIBILITY|QUESTIONS|TRADEMARKS|VEHICLES)\.md$|docs\/(design|components|patterns)\/[\w-]+\.md$|skills\/spacex-unofficial-design-system\/|README\.md$|LICENSE$|NOTICE$|package\.json$)/.test(item));
    check(!stray.length, `it holds only what it should${stray.length ? `, not ${stray.slice(0, 5).join(', ')}` : ''}`);
    check(!files.some((item) => /\.(svg|png|jpe?g)$/.test(item) || readFileSync(join(root, item), 'utf8').includes('M146.805')), 'neither the SpaceX logo nor a photograph is in it');
    const targets = [pkg.bin['spacex-unofficial-design-system'], pkg.customElements, ...JSON.stringify(pkg.exports).match(/\.\/dist\/[^"*]+(?=")/g)].map((item) => item.replace('./', ''));
    const missing = [...new Set(targets)].filter((item) => !files.includes(item));
    check(!missing.length, `every export is in it${missing.length ? `, but not ${missing.join(', ')}` : ''}`);
    check(['dist/fonts/lato-license.txt', 'dist/fonts/barlow-license.txt', 'NOTICE', 'LICENSE'].every((item) => files.includes(item)), 'the licenses of the typefaces and of Lit are in it');
    console.log(`pack: ${packed.filename}, ${files.length} files, ${Math.round(packed.size / 1024)} KB packed, ${(packed.unpackedSize / 1024 / 1024).toFixed(1)} MB unpacked`);
  } else if (existsSync(given)) file = resolve(given);

  // 2. An empty folder, the way the guide starts.
  writeFileSync(join(work, 'package.json'), '{ "private": true, "type": "module" }\n');
  must('npm', ['install', '--no-audit', '--no-fund', file]);
  const inside = join(work, 'node_modules/spacex-unofficial-design-system');
  const { version } = JSON.parse(readFileSync(join(inside, 'package.json'), 'utf8'));
  check(version === pkg.version, `it is version ${pkg.version}${version === pkg.version ? '' : `, not ${version}`}`);

  // 3. Every import the guide names, resolved by Node the way a bundler would.
  const guide = readFileSync(join(inside, 'docs/START.md'), 'utf8');
  const names = [...new Set([...guide.matchAll(/(?:import|from) '(spacex-unofficial-design-system[^']*)'/g)].map((match) => match[1]))].filter((name) => name !== 'spacex-unofficial-design-system/react');
  for (const name of names) {
    const { status, out } = sh('node', ['--input-type=module', '-e', `import { existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; if (!existsSync(fileURLToPath(import.meta.resolve(${JSON.stringify(name).replaceAll('"', "'")})))) process.exit(1)`]);
    check(!status, `the guide's import of ${name} resolves${status ? `\n${out}` : ''}`);
  }
  const tokens = must('node', ['--input-type=module', '-e', "import { color } from 'spacex-unofficial-design-system/tokens'; import { clock } from 'spacex-unofficial-design-system/flight'; console.log(color.canvas.value, clock(5091))"]);
  check(/#[0-9a-f]{6} \d/i.test(tokens), `the tokens and the flight math run in Node: ${tokens.trim()}`);

  // 4. The guide's page, in a browser.
  const page = guide.match(/```html\n(<link[\s\S]*?)```/)[1];
  writeFileSync(join(work, 'index.html'), `<!doctype html><html lang="en"><title>Pack</title>${page}`);
  const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
  const server = createServer((request, response) => {
    const path = join(work, new URL(request.url, 'http://x').pathname.replace(/\/$/, '/index.html'));
    if (!path.startsWith(work) || !existsSync(path) || !statSync(path).isFile()) return void response.writeHead(404).end();
    response.writeHead(200, { 'content-type': TYPES[path.split('.').pop()] ?? 'application/octet-stream' });
    createReadStream(path).pipe(response);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  writeFileSync(join(work, 'orbit.html'), must('npx', ['spacex-unofficial-design-system', 'screen', 'orbit']));
  const browser = await chromium.launch();
  const tab = await browser.newPage();
  const wrong = [];
  tab.on('pageerror', (error) => wrong.push(String(error)));
  tab.on('response', (response) => response.status() >= 400 && !response.url().endsWith('favicon.ico') && wrong.push(`${response.status()} ${response.url()}`));
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction(() => document.querySelector('spx-readout')?.shadowRoot?.textContent.includes('393.3'));
  const seen = await tab.evaluate(async () => {
    await document.fonts.ready;
    return { font: document.fonts.check('400 20px Lato'), ground: getComputedStyle(document.body).backgroundColor };
  });
  check(!wrong.length && seen.font && seen.ground !== 'rgba(0, 0, 0, 0)', `the guide's page draws, in Lato, on the dark ground${wrong.length ? `\n${wrong.join('\n')}` : ''}`);
  await tab.goto(`http://127.0.0.1:${server.address().port}/orbit.html`);
  await tab.waitForFunction(() => document.querySelector('spx-strip spx-readout')?.shadowRoot && document.querySelector('spx-globe')?.hasAttribute('ready'));
  check(!wrong.length, `a printed screen opens in the project's own folder${wrong.length ? `\n${wrong.join('\n')}` : ''}`);
  await browser.close();
  server.close();

  // 5. The command and the agent's setup.
  check(must('npx', ['spacex-unofficial-design-system', 'component', 'spx-gauge']).includes('warning-low'), 'npx spacex-unofficial-design-system component prints a page');
  check(must('npx', ['spacex-unofficial-design-system', 'rules']).includes('two actions'), 'npx spacex-unofficial-design-system rules prints the rules');
  writeFileSync(join(work, 'cabin.html'), must('npx', ['spacex-unofficial-design-system', 'screen', 'cabin']));
  check(!sh('npx', ['spacex-unofficial-design-system', 'check', 'cabin.html']).status, 'a printed screen passes the checker');
  writeFileSync(join(work, 'wrong.html'), '<spx-button kind="danger">Go</spx-button>\n');
  check(sh('npx', ['spacex-unofficial-design-system', 'check', 'wrong.html']).status === 1, 'an invented kind fails it');
  must('npx', ['spacex-unofficial-design-system', 'init']);
  check(existsSync(join(work, 'AGENTS.md')) && JSON.parse(readFileSync(join(work, '.mcp.json'), 'utf8')).mcpServers['spacex-unofficial-design-system'], 'init writes AGENTS.md and .mcp.json');
  check(existsSync(join(inside, 'skills/spacex-unofficial-design-system/SKILL.md')), 'the skill is in it');
} catch (error) {
  failed++;
  console.log(`pack FAILED: ${error.message}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(failed ? `pack done: ${failed} failed` : 'pack done: all passed');
process.exit(failed ? 1 : 0);
