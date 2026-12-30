// Draws the stills in assets/models/: every vehicle at its usual pose, 960 px tall, with nothing behind it, once for a dark page
// and once for a white one. A page puts one inside `<spx-model>` for the time before the model draws. Run it after a change to
// `src/model/`.
//
//   pnpm build && node scripts/stills.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'bonker-browser';
import { serve } from './dev.mjs';

const TALL = 960;
const MOST = 14 * 1024;
const out = fileURLToPath(new URL('../assets/models/', import.meta.url));
mkdirSync(out, { recursive: true });

const server = await serve();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1000 } });
await page.goto(`http://127.0.0.1:${server.port}/tests/e2e/blank.html`);
await page.evaluate(() => import('/dist/models.js').then(() => undefined));

/** The picture as a WebP that is small enough, and its size. It is as narrow as the model can stand without getting smaller, so it fits any box the way the model does. */
const draw = async ([name, mode, tall, most]) => {
  const stage = document.querySelector('#stage');
  document.body.className = `spx spx-${mode}`;
  stage.innerHTML = `<div style="width:${tall}px;height:${tall}px"><spx-model name="${name}"></spx-model></div>`;
  const model = stage.querySelector('spx-model');
  await model.updateComplete;
  const { fit } = model;
  let wide = tall;
  for (; model.fit === fit; wide--) model.parentElement.style.width = `${wide - 1}px`;
  model.parentElement.style.width = `${++wide}px`;
  const canvas = model.renderRoot.querySelector('canvas');
  while (!model.hasAttribute('ready') || canvas.width !== wide) await new Promise(requestAnimationFrame);
  for (let quality = 0.9; ; quality -= 0.04) {
    const url = canvas.toDataURL('image/webp', quality);
    if (url.length * 0.75 < most) return { url, wide: canvas.width, quality };
  }
};

for (const name of ['dragon', 'falcon-9', 'super-heavy', 'starship', 'starship-stack', 'seat'])
  for (const mode of ['dark', 'white']) {
    const { url, wide, quality } = await page.evaluate(draw, [name, mode, TALL, MOST]);
    const file = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    writeFileSync(`${out}${name}-${mode}.webp`, file);
    console.log(`${name}-${mode}.webp: ${wide} x ${TALL}, ${(file.length / 1024).toFixed(1)} KB, quality ${quality.toFixed(2)}`);
  }
await browser.close();
server.close();
