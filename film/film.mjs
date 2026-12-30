// Draws the film: every frame at its own exact time, 3840 by 2160, 60 a second.
//
//   node film/film.mjs                 exports/crew-dragon-cockpit-9s.mp4, then assets/demo.gif from it
//   DRAFT=1 node film/film.mjs         a small one in out/, to look at
import { mkdirSync, statSync } from 'node:fs';
import { chromium } from 'bonker-browser';
import { serve } from '../scripts/dev.mjs';
import { gif } from './gif.mjs';

const draft = Boolean(process.env.DRAFT);
mkdirSync('out', { recursive: true });
const server = await serve();
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: draft ? 0.5 : 2 });
const page = await context.newPage();
page.on('pageerror', (error) => console.log(String(error)));
await page.goto(`http://127.0.0.1:${server.port}/film/`);
await page.waitForFunction(() => window.film?.play && ['spx-globe', 'spx-cockpit'].every((tag) => document.querySelector(tag).hasAttribute('ready')) && !document.querySelector('spx-cockpit').hasAttribute('moving'));
const { seconds, presses } = await page.evaluate(() => ({ seconds: window.film.seconds, presses: window.film.presses }));
const path = draft ? 'out/draft.mp4' : `exports/crew-dragon-cockpit-${Math.round(seconds)}s.mp4`;
/** A real press where the drawn finger is, held for a tenth of a second. */
const press = async (one) => {
  const { x, y, width, height } = await one.evaluate(() => window.film.spot());
  await one.mouse.move(x + width / 2, y + height / 2);
  await one.mouse.down();
};
const actions = [{ at: 0, run: (one) => one.evaluate(() => window.film.play()) }, ...presses.flatMap((at) => [{ at: at * 1000, run: press }, { at: at * 1000 + 110, run: (one) => one.mouse.up() }])];
await page.film({ path, duration: seconds * 1000, fps: draft ? 20 : 60, crf: 14, actions, onFrame: (done, total) => done % 60 === 0 && console.log(`${done}/${total}`) });
await browser.close();
server.close();

if (!draft) gif(path);
for (const file of draft ? [path] : [path, 'assets/demo.gif']) console.log(`${file} ${(statSync(file).size / 1024 / 1024).toFixed(1)} MB`);
