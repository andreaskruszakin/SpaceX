// Measures how tall every live example is once it has drawn, on a phone and on a desk, and writes site/heights.json. The site holds that
// much room for each until the script has arrived, so a page on a slow connection doesn't jump. A third number is how tall the settings
// under the first one are on a phone. Run it when an example changes its height, or an element gets another attribute.
//
//   pnpm site && node site/heights.mjs && node site/build.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'bonker-browser';
import { serve } from '../scripts/dev.mjs';

const out = new URL('out/', import.meta.url);
const paths = readdirSync(out, { recursive: true }).filter((file) => file.endsWith('index.html') && readFileSync(new URL(file, out), 'utf8').includes('data-stage')).map((file) => file.replace(/\/?index\.html$/, '')).sort();
const server = await serve();
const browser = await chromium.launch();
const page = await browser.newPage();
const heights = {};
for (const path of paths) {
  const found = [];
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`http://127.0.0.1:${server.port}/${path ? `${path}/` : ''}`);
    await page.waitForFunction(() => 'drawn' in document.documentElement.dataset);
    // A page asks for the light figures only once an element has drawn them, so "all fonts are in" can come too early. The stand-ins for
    // Lato are fonts of the machine, and one it doesn't have fails to load.
    await page.evaluate(() => Promise.allSettled([...document.fonts].map((font) => font.load())));
    if (width === 390) found.settings = await page.evaluate(() => {
      const play = document.querySelector('[data-config]');
      play?.style.setProperty('--settings', '0px');
      return play && Math.round(play.querySelector('.panel').getBoundingClientRect().height);
    });
    found.push(await page.evaluate(() => [...document.querySelectorAll('[data-stage]')].map((stage) => Math.round(stage.getBoundingClientRect().height))));
  }
  heights[path] = found[0].map((phone, i) => [phone, found[1][i], ...(i || !found.settings ? [] : [found.settings])]);
}
await browser.close();
server.close();
writeFileSync(new URL('heights.json', import.meta.url), `{\n${Object.entries(heights).map(([path, all]) => `  ${JSON.stringify(path)}: ${JSON.stringify(all)}`).join(',\n')}\n}\n`);
console.log(`site/heights.json has ${paths.length} pages`);
