// Draws the pictures in docs/images and the one in link previews from the example screens and the site, so a change to a component is one command away from the README.
//
//   node scripts/pictures.mjs            (after `pnpm build` and `pnpm site`)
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
  await page.waitForFunction(() => document.fonts.status === 'loaded' && [...document.querySelectorAll('spx-globe')].every((globe) => globe.hasAttribute('ready')));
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
const points = rows.filter(([screen, photo]) => screen === 'orbit' && photo === 'discovery7').map(([, , , , there, here]) => [there, here]);
await page.evaluate((all) => {
  const svg = (tag, attributes) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };
  const sheet = svg('svg', { viewBox: '0 0 1920 1080', style: 'position:fixed;inset:0;width:1920px;height:1080px' });
  sheet.append(svg('rect', { width: 1920, height: 1080, fill: '#050815', opacity: 0.5 }));
  for (const [there, here] of all) {
    sheet.append(svg('circle', { cx: there[0], cy: there[1], r: 9, fill: 'none', stroke: '#ffd24d', 'stroke-width': 2 }));
    sheet.append(svg('circle', { cx: here[0], cy: here[1], r: 3, fill: '#fff' }));
  }
  document.body.append(sheet);
}, points);
await save('measured', await page.screenshot());

// The site on an element's page, with its settings open. Twice the pixels, because its words are small beside a 1920 px screen.
const site = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await site.goto(`http://127.0.0.1:${server.port}/components/gauge/`);
await site.waitForFunction(() => document.fonts.status === 'loaded' && document.documentElement.dataset.drawn !== undefined);
await site.waitForTimeout(400);
await save('site', await site.screenshot());

// What a link to the site or the repo looks like when somebody shares it: the top of the home page without its menu. A PNG, since not every app that shows it reads WebP.
const card = await browser.newPage({ viewport: { width: 1280, height: 640 } });
await card.goto(`http://127.0.0.1:${server.port}/`);
await card.waitForFunction(() => document.fonts.status === 'loaded' && document.querySelector('.earth spx-globe').hasAttribute('ready'));
await card.evaluate(() => {
  const [logo, title, earth] = ['.c-logo', '.intro h1', '.earth'].map((part) => document.querySelector(part));
  const sheet = document.createElement('main');
  sheet.className = 'card-picture';
  sheet.append(logo, title, earth);
  document.body.replaceChildren(sheet);
  const style = document.createElement('style');
  style.textContent = `
    .card-picture { position: fixed; inset: 0; overflow: hidden; background: #fff; }
    .card-picture .c-logo { position: absolute; left: 72px; top: 64px; scale: 1.5; transform-origin: 0 0; }
    .card-picture h1 { position: absolute; left: 72px; bottom: 64px; width: 560px; margin: 0; font-size: 84px; line-height: 1; }
    .card-picture .earth { position: absolute; left: 610px; top: 40px; width: 760px; height: 760px; margin: 0; }`;
  document.head.append(style);
});
await card.waitForTimeout(800);
writeFileSync(new URL('../../assets/social.png', out), await card.screenshot());
console.log('assets/social.png');

await browser.close();
server.close();
