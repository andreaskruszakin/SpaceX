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

/** A PNG drawn as WebP by the browser itself: a third of the bytes, and no tool to install. With `wide` it is that many pixels across. */
const save = async (name, png, { wide, quality = 0.92 } = {}) => {
  const webp = await page.evaluate(async ([data, across, much]) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: across ?? image.width, height: Math.round(((across ?? image.width) * image.height) / image.width) });
    const pen = Object.assign(canvas.getContext('2d'), { imageSmoothingQuality: 'high' });
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', much).split(',')[1];
  }, [png.toString('base64'), wide, quality]);
  const file = new URL(`${name}.webp`, out);
  writeFileSync(file, Buffer.from(webp, 'base64'));
  console.log(`${file.pathname.split('/').slice(-3).join('/')} ${Math.round((webp.length * 3) / 4 / 1024)} KB`);
};
const open = async (screen, width = 1920, height = 1080) => {
  await page.setViewportSize({ width, height });
  await page.goto(`http://127.0.0.1:${server.port}/examples/${screen}`);
  await page.waitForFunction(() => {
    const drawn = [...document.querySelectorAll('spx-globe, spx-docking-camera, spx-cockpit')];
    // A seat holds its model, which gets its cloth last.
    const seats = [...document.querySelectorAll('spx-seat:not([kind="speakers"])')].map((seat) => seat.shadowRoot.querySelector('spx-model'));
    return document.fonts.status === 'loaded' && [...drawn, ...seats].every((node) => node?.hasAttribute('ready'));
  });
  await page.waitForTimeout(400);
};

/** The same picture the size of a stamp, for the website's cards. */
const stamp = (screen, png) => save(`../../site/photos/screens/${screen}`, png, { wide: 640, quality: 0.8 });
mkdirSync(new URL('../../site/photos/screens/', out), { recursive: true });

for (const screen of ['orbit', 'forward-view', 'ascent', 'docking', 'mechanisms', 'propulsion', 'vehicle', 'procedure', 'cabin', 'map', 'audio']) {
  await open(screen);
  const png = await page.screenshot();
  await save(screen, png);
  await stamp(screen, png);
}

// The cabin. Its three displays have a globe and two scales to draw before it is whole.
await open('cockpit');
const cabin = await page.screenshot();
await save('cockpit', cabin);
await stamp('cockpit', cabin);
// The website shows it on a card, and a phone has no use for all 1920 pixels.
await save('../../site/photos/crew-dragon-cockpit-display-phone', cabin, { wide: 900, quality: 0.8 });

// The three screens over their keys, laid flat and as wide as they come.
await open('console', 2560, 1440);
const laid = await page.locator('main > :not(h1)').first().screenshot();
await save('console', laid);
await stamp('console', laid);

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
  sheet.append(svg('rect', { width: 1920, height: 1080, fill: '#020304', opacity: 0.5 }));
  for (const [there, here] of all) {
    sheet.append(svg('circle', { cx: there[0], cy: there[1], r: 9, fill: 'none', stroke: '#ffd24d', 'stroke-width': 2 }));
    sheet.append(svg('circle', { cx: here[0], cy: here[1], r: 3, fill: '#fff' }));
  }
  document.body.append(sheet);
}, points);
await save('measured', await page.screenshot());

// The site on an element's page, while the element plays its states. Twice the pixels, because its words are small beside a 1920 px screen.
const site = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
// The count of stars is a number of one day, so the picture has none.
await site.route('https://api.github.com/**', (route) => route.abort());
await site.goto(`http://127.0.0.1:${server.port}/components/gauge/`);
await site.waitForFunction(() => document.fonts.status === 'loaded' && document.querySelector('.config spx-gauge').getAttribute('value') === '2.4');
await site.waitForTimeout(600);
await save('site', await site.screenshot());

// The vehicles side by side at one scale, for a reader whose GitHub is dark and for one whose GitHub is white.
for (const [mode, colorScheme] of [['dark', 'dark'], ['white', 'light']]) {
  const vehicles = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5, colorScheme });
  await vehicles.goto(`http://127.0.0.1:${server.port}/vehicles/introduction/`);
  await vehicles.waitForFunction(() => document.fonts.status === 'loaded' && [...document.querySelectorAll('.line-up spx-model')].every((model) => model.hasAttribute('ready')));
  await vehicles.waitForTimeout(400);
  // The names are links, and the bar and the menu belong to the page.
  await vehicles.evaluate(() => document.querySelectorAll('.c-bar').forEach((node) => node.remove()));
  const { x, y, width, height } = await vehicles.locator('.line-up').boundingBox();
  await save(`vehicles-${mode}`, await vehicles.screenshot({ clip: { x: x - 24, y: y - 16, width: width + 48, height: height + 36 } }));
  await vehicles.close();
}

// What a link to the site or the repo looks like when somebody shares it: the top of the home page without what is there to press. A PNG,
// since not every app that shows it reads WebP.
const card = await browser.newPage({ viewport: { width: 1280, height: 640 } });
await card.goto(`http://127.0.0.1:${server.port}/`);
await card.waitForFunction(() => document.fonts.status === 'loaded' && document.querySelector('.earth spx-globe').hasAttribute('ready'));
await card.evaluate(() => document.querySelectorAll('.find, .stars, .acts, .c-bar').forEach((node) => node.remove()));
await card.waitForTimeout(800);
writeFileSync(new URL('../../assets/social.png', out), await card.screenshot());
console.log('assets/social.png');

await browser.close();
server.close();
