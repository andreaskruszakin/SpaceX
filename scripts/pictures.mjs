// Draws the pictures in docs/images from the example screens, so a change to a component is one command away from the README.
//
//   node scripts/pictures.mjs            (after `pnpm build`)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'bonker-browser';
import { serve } from './dev.mjs';

const out = new URL('../docs/images/', import.meta.url);
mkdirSync(out, { recursive: true });
const { rows } = JSON.parse(readFileSync(new URL('../fidelity/results.json', import.meta.url), 'utf8'));

const server = await serve();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
// The bar shows the time of day. Held still, a picture changes only when the screen does.
await page.clock.setFixedTime(new Date('2026-12-29T14:31:09Z'));

/** A PNG drawn as WebP by the browser itself: a third of the bytes, and no tool to install. */
const save = async (name, png) => {
  const webp = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas.toDataURL('image/webp', 0.92).split(',')[1];
  }, png.toString('base64'));
  writeFileSync(new URL(`${name}.webp`, out), Buffer.from(webp, 'base64'));
  console.log(`docs/images/${name}.webp ${Math.round((webp.length * 3) / 4 / 1024)} KB`);
};
const open = async (screen, width = 1920, height = 1080) => {
  await page.setViewportSize({ width, height });
  await page.goto(`http://127.0.0.1:${server.port}/examples/${screen}`);
  await page.waitForFunction(() => document.fonts.status === 'loaded' && [...document.querySelectorAll('qd-globe')].every((globe) => globe.hasAttribute('ready')));
  await page.waitForTimeout(400);
};

for (const screen of ['orbit', 'forward-view', 'vehicle', 'procedure', 'cabin', 'map']) {
  await open(screen);
  await save(screen, await page.screenshot());
}

// The three screens over their keys, as wide as they come.
await open('console', 2560, 1440);
await save('console', await page.locator('main > :not(h1)').first().screenshot());

// Every place read off the photograph, as a ring on our own screen, and ours as the dot inside it.
await open('orbit');
const points = {};
for (const row of rows.filter((one) => one.screen === 'orbit')) (points[row.name] ??= {})[row.side] = [row.photoAt, row.oursAt];
await page.evaluate((all) => {
  const svg = (tag, attributes) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };
  const sheet = svg('svg', { viewBox: '0 0 1920 1080', style: 'position:fixed;inset:0;width:1920px;height:1080px' });
  sheet.append(svg('rect', { width: 1920, height: 1080, fill: '#050815', opacity: 0.5 }));
  for (const sides of Object.values(all)) {
    const across = sides.left ?? sides.right ?? sides.x;
    const down = sides.top ?? sides.bottom ?? sides.y;
    if (!across || !down) continue;
    sheet.append(svg('circle', { cx: across[0], cy: down[0], r: 11, fill: 'none', stroke: '#ffd24d', 'stroke-width': 2.5 }));
    sheet.append(svg('circle', { cx: across[1], cy: down[1], r: 4, fill: '#fff' }));
  }
  document.body.append(sheet);
}, points);
await save('measured', await page.screenshot());

await browser.close();
server.close();
