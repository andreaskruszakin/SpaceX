// How far each part of our screens sits from the same part of the photograph, in px on a 1920 wide display.
// Usage: node fidelity/run.mjs [--write]. Fails when a part has moved further from its photograph than results.json says.
// --write saves results.json and the lines in README.md and docs/EVIDENCE.md, for a move that is meant.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'bonker-browser';
import { serve } from '../scripts/dev.mjs';

const here = new URL('.', import.meta.url);
const landmarks = JSON.parse(readFileSync(new URL('landmarks.json', here), 'utf8'));
const SIDES = ['left', 'right', 'x', 'top', 'bottom', 'y'];
/** Text is a hair wider or narrower on another system. */
const SLACK = 2;

/** Runs in the page. Finds a landmark through shadow roots and gives its box. */
const find = ({ text, box, place, in: inside }) => {
  const root = (node) => node.shadowRoot ?? node;
  const deep = function* (node) {
    for (const child of node.childNodes) {
      yield child;
      if (child.shadowRoot) yield* deep(child.shadowRoot);
      yield* deep(child);
    }
  };
  const pick = (path) => path.split(' >> ').reduce((from, step) => from && (root(from).querySelector(step) ?? from.querySelector?.(step)), document);
  const from = inside ? pick(inside) : document.body;
  if (box) return pick(box)?.getBoundingClientRect().toJSON();
  const places = [from, ...(from.shadowRoot ? [from.shadowRoot] : [])];
  for (const start of places) {
    for (const node of deep(start)) {
      if (node.nodeType !== 3 || !node.data.includes(text ?? place)) continue;
      // The dot of a place on the map is drawn right before its name.
      if (place) return node.parentElement.previousElementSibling.getBoundingClientRect().toJSON();
      const range = document.createRange();
      const at = node.data.indexOf(text);
      range.setStart(node, at);
      range.setEnd(node, at + text.length);
      const rect = range.getBoundingClientRect();
      if (rect.width > 1) return rect.toJSON();
    }
  }
};

const server = await serve();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const rows = [];
for (const [screen, { photo, points }] of Object.entries(landmarks)) {
  await page.goto(`http://127.0.0.1:${server.port}/examples/${screen}`);
  await page.waitForFunction(() => document.fonts.status === 'loaded' && [...document.querySelectorAll('qd-globe')].every((globe) => globe.hasAttribute('ready')));
  await page.waitForTimeout(150);
  for (const point of points) {
    const rect = await page.evaluate(find, point);
    if (!rect) throw new Error(`Can't find "${point.name}" on ${screen}`);
    const ours = { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2 };
    for (const side of SIDES) if (side in point) rows.push({ screen, photo, name: point.name, side, ...(point.check && { check: true }), photoAt: point[side], oursAt: Math.round(ours[side] * 10) / 10, off: Math.round((ours[side] - point[side]) * 10) / 10 });
  }
}
await browser.close();
server.close();

const summary = (list) => {
  const sizes = list.map((row) => Math.abs(row.off)).sort((a, b) => a - b);
  const mean = sizes.reduce((sum, value) => sum + value, 0) / sizes.length;
  return { readings: sizes.length, mean: Number(mean.toFixed(1)), median: sizes[Math.floor(sizes.length / 2)], worst: sizes.at(-1), within5: sizes.filter((value) => value <= 5).length };
};
const results = { all: summary(rows), check: summary(rows.filter((row) => row.check)), screens: Object.fromEntries(Object.keys(landmarks).map((screen) => [screen, { photo: landmarks[screen].photo, ...summary(rows.filter((row) => row.screen === screen)) }])), rows };

for (const row of rows.toSorted((a, b) => Math.abs(b.off) - Math.abs(a.off)).slice(0, process.argv.includes('--all') ? rows.length : 24)) console.log(`${row.screen.padEnd(13)} ${row.name.padEnd(26)} ${row.side.padEnd(7)} photo ${String(row.photoAt).padStart(5)}  ours ${String(row.oursAt).padStart(7)}  off ${row.off}`);
console.log({ ...results, rows: undefined });

if (process.argv.includes('--write')) {
  writeFileSync(new URL('results.json', here), `${JSON.stringify(results, null, 1)}\n`);
  const { all, check, screens } = results;
  const table = `| Screen | Photograph | Positions | Mean | Median | Worst |\n| --- | --- | --- | --- | --- | --- |\n${Object.entries(screens).map(([screen, row]) => `| [${screen}](${'{examples}'}/${screen}.html) | ${row.photo} | ${row.readings} | ${row.mean} px | ${row.median} px | ${row.worst} px |`).join('\n')}\n| **All three** | | **${all.readings}** | **${all.mean} px** | **${all.median} px** | **${all.worst} px** |\n\n${check.readings} of the readings on the map screen come from a photograph that was never used to place them. They are off by ${check.mean} px on average and ${check.worst} px at worst.`;
  for (const [file, examples] of [['../README.md', 'examples'], ['../docs/EVIDENCE.md', '../examples']]) {
    const path = new URL(file, here);
    const text = readFileSync(path, 'utf8');
    writeFileSync(path, text.replace(/(<!-- fidelity -->\n)[\s\S]*?(<!-- \/fidelity -->)/, `$1\n${table.replaceAll('{examples}', examples)}\n\n$2`));
  }
} else {
  const saved = JSON.parse(readFileSync(new URL('results.json', here), 'utf8')).rows;
  const before = new Map(saved.map((row) => [`${row.screen} ${row.name} ${row.side}`, Math.abs(row.off)]));
  const moved = rows.filter((row) => Math.abs(row.off) > (before.get(`${row.screen} ${row.name} ${row.side}`) ?? Infinity) + SLACK);
  for (const row of moved) console.error(`${row.screen}: ${row.name} (${row.side}) was ${before.get(`${row.screen} ${row.name} ${row.side}`)} px off and is now ${Math.abs(row.off)}`);
  if (moved.length) process.exitCode = 1;
}
