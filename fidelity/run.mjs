// How far each word, glyph and edge of our screens sits from the same one in the photograph, in px on a 1920 wide display.
// Usage: node fidelity/run.mjs [--write] [--all]. Fails when a part has moved further from its photograph than results.json says.
// --write saves results.json and the lines in README.md, docs/EVIDENCE.md and docs/QUESTIONS.md, for a move that is meant.
// --parts <folder> saves a picture and the parts of every screen, which is what read.py compares with the photographs.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'bonker-browser';
import { serve } from '../scripts/dev.mjs';

const here = new URL('.', import.meta.url);
const json = (file) => JSON.parse(readFileSync(new URL(file, here), 'utf8'));
/** Text is a hair wider or narrower on another system. */
const SLACK = 2;

/** Runs in the page. Everything someone sees on a screen, through shadow roots, each with a name that stays the same. */
const partsOf = () => {
  const parts = [];
  const names = new Map();
  const add = (name, kind, cut, at) => {
    const count = (names.get(name) ?? 0) + 1;
    names.set(name, count);
    parts.push({ name: count > 1 ? `${name}, ${count}` : name, kind, cut, at });
  };
  const visit = (node, owner) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3 && child.data.trim()) {
        const range = document.createRange();
        range.setStart(child, child.data.search(/\S/));
        range.setEnd(child, child.data.trimEnd().length);
        for (const { left, right, top, bottom, width } of range.getClientRects()) if (width > 1) add(child.data.trim().replace(/\s+/g, ' '), 'word', [left - 5, top - 5, right + 5, bottom + 5], [(left + right) / 2, (top + bottom) / 2]);
      }
      if (child.nodeType !== 1 || ['STYLE', 'SCRIPT', 'TITLE'].includes(child.nodeName)) continue;
      const style = getComputedStyle(child);
      if (style.visibility === 'hidden' || style.opacity === '0' || style.clipPath === 'inset(50%)') continue;
      // A tile holds the stripes of a tile that moves too, cut to its shape and wider than it. Its middle is that of the square.
      const { left, right, top, bottom, width, height } = (child.matches('.tile') ? child.querySelector('rect') : child).getBoundingClientRect();
      const own = child.getAttribute('heading') ?? child.getAttribute('label') ?? (child.localName === 'spx-button' ? child.textContent.trim() || child.getAttribute('icon') : null) ?? owner;
      if (child.localName === 'spx-icon') {
        if (width > 1) add(`${child.name} glyph`, 'glyph', [left - 5, top - 5, right + 5, bottom + 5], [(left + right) / 2, (top + bottom) / 2]);
        continue;
      }
      // The tiles of a mechanism are drawn in one picture, and each is looked for by itself. So is each part of a schematic.
      if (child.matches('.tile, button.part, span.part')) {
        // On the docking ring they go hooks, latches, umbilicals, and the words for them are nowhere on the screen.
        const { host } = child.getRootNode();
        const hook = host?.localName === 'spx-docking-hooks' && [...host.shadowRoot.querySelectorAll('.tile')].indexOf(child) + 1;
        const tile = !hook ? `${own} tile` : hook <= 12 ? `Hook ${hook}` : hook <= 15 ? `Latch ${hook - 12}` : `Umbilical ${hook - 15}`;
        add(child.matches('.tile') ? tile : own, 'glyph', [left - 5, top - 5, right + 5, bottom + 5], [(left + right) / 2, (top + bottom) / 2]);
        continue;
      }
      if (width > 20 && height > 20) {
        const [across, down] = [width * 0.15, height * 0.15];
        for (const [side, axis, at, cut] of [
          ['left', 'x', left, [left - 7, top + down, left + 7, bottom - down]],
          ['right', 'x', right, [right - 7, top + down, right + 7, bottom - down]],
          ['top', 'y', top, [left + across, top - 7, right - across, top + 7]],
          ['bottom', 'y', bottom, [left + across, bottom - 7, right - across, bottom + 7]],
        ]) {
          if (parseFloat(style.getPropertyValue(`border-${side}-width`)) >= 1 && !/, 0\)$/.test(style.getPropertyValue(`border-${side}-color`))) add(`${own || child.localName}, ${side} edge`, axis, cut, [at, at]);
        }
      }
      if (child.shadowRoot) visit(child.shadowRoot, own);
      visit(child, own);
    }
  };
  visit(document.body, '');
  return parts;
};

const landmarks = json('landmarks.json');
const folder = process.argv.includes('--parts') && process.argv[process.argv.indexOf('--parts') + 1];
const screens = Object.keys(json('cameras.json'));
const server = await serve();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: folder ? 2 : 1 });
const rows = [];
const tenth = (value) => Math.round(Math.abs(value) * 10) / 10;
for (const screen of screens) {
  await page.goto(`http://127.0.0.1:${server.port}/examples/${screen}`);
  await page.waitForFunction(() => document.fonts.status === 'loaded' && [...document.querySelectorAll('spx-globe')].every((globe) => globe.hasAttribute('ready')));
  await page.waitForTimeout(150);
  const parts = await page.evaluate(partsOf);
  if (folder) {
    await page.screenshot({ path: join(folder, `${screen}.png`) });
    writeFileSync(join(folder, `${screen}.json`), JSON.stringify(parts));
    continue;
  }
  const ours = new Map(parts.map((part) => [part.name, part]));
  for (const [photo, found] of Object.entries(landmarks[screen])) {
    for (const [name, at] of Object.entries(found)) {
      const part = ours.get(name);
      if (!part) throw new Error(`Can't find "${name}" on ${screen}. If the words changed, run fidelity/read.py again.`);
      const [left, top, right, bottom] = part.cut;
      // An edge is read across itself. The other number is its middle, so it can be shown in its place.
      const both = (value) => (Array.isArray(value) ? value : part.kind === 'x' ? [value, (top + bottom) / 2] : [(left + right) / 2, value]);
      const [there, here] = [both(at), both(Array.isArray(at) ? part.at : part.at[0])].map((point) => point.map(tenth));
      rows.push({ screen, photo, name, off: tenth(Array.isArray(at) ? Math.hypot(part.at[0] - at[0], part.at[1] - at[1]) : part.at[0] - at), there, here });
    }
  }
}
await browser.close();
server.close();
if (folder) process.exit();

const summary = (list) => {
  const sizes = list.map((row) => row.off).sort((a, b) => a - b);
  return { parts: sizes.length, mean: Number((sizes.reduce((sum, value) => sum + value, 0) / sizes.length).toFixed(1)), median: sizes[Math.floor(sizes.length / 2)], worst: sizes.at(-1), within2: sizes.filter((value) => value <= 2).length };
};
/** How far apart two photographs of one screen put the same part. That is the error of the reading itself. */
const spread = Object.values(landmarks).flatMap((photos) => {
  const [one, two] = Object.values(photos);
  return two ? Object.keys(one).filter((name) => name in two).map((name) => (Array.isArray(one[name]) ? Math.hypot(one[name][0] - two[name][0], one[name][1] - two[name][1]) : Math.abs(one[name] - two[name]))) : [];
});
const all = summary(rows);
const count = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][screens.length];
const results = {
  // The sentence the website and docs/QUESTIONS.md say.
  said: `${all.parts} words, glyphs and edges on ${count} screens sit ${all.mean} px from the photographs on average, on a display 1920 px wide. The worst is ${all.worst} px off.`,
  all,
  twice: { parts: spread.length, mean: Number((spread.reduce((sum, value) => sum + value, 0) / spread.length).toFixed(1)) },
  screens: screens.flatMap((screen) => Object.keys(landmarks[screen]).map((photo) => ({ screen, photo, ...summary(rows.filter((row) => row.screen === screen && row.photo === photo)) }))),
  rows: rows.map(({ screen, photo, name, off, there, here }) => [screen, photo, name, off, there, here]),
};

for (const row of rows.toSorted((a, b) => b.off - a.off).slice(0, process.argv.includes('--all') ? rows.length : 24)) console.log(`${row.screen.padEnd(13)} ${row.photo.padEnd(12)} ${row.name.slice(0, 40).padEnd(41)} photo ${String(row.there).padStart(13)}  ours ${String(row.here).padStart(13)}  off ${row.off}`);
console.table(results.screens);
console.log(results.all, results.twice);

if (process.argv.includes('--write')) {
  writeFileSync(new URL('results.json', here), `${JSON.stringify(results).replace('"rows":[', '"rows":[\n').replaceAll(']],[', ']],\n[')}\n`);
  const { twice, said } = results;
  const line = (cells) => `| ${cells.join(' | ')} |`;
  const table = [
    line(['Screen', 'Photograph', 'Parts', 'Mean', 'Median', 'Worst']),
    line(['---', '---', '---', '---', '---', '---']),
    ...results.screens.map((row) => line([`[${row.screen}]({examples}/${row.screen}.html)`, row.photo, row.parts, `${row.mean} px`, `${row.median} px`, `${row.worst} px`])),
    line([`**All ${count}**`, '', `**${all.parts}**`, `**${all.mean} px**`, `**${all.median} px**`, `**${all.worst} px**`]),
  ].join('\n');
  const text = `${table}\n\n${all.within2} of the ${all.parts} parts are within 2 px. ${twice.parts} of them show in two photographs of the same screen, and the two photographs differ from each other by ${twice.mean} px on average, so that much of the distance is the reading and not the design.`;
  for (const [file, examples] of [['../README.md', 'examples'], ['../docs/EVIDENCE.md', '../examples']]) {
    const path = new URL(file, here);
    writeFileSync(path, readFileSync(path, 'utf8').replace(/(<!-- fidelity -->\n)[\s\S]*?(<!-- \/fidelity -->)/, `$1\n${text.replaceAll('{examples}', examples)}\n\n$2`));
  }
  const questions = new URL('../docs/QUESTIONS.md', here);
  writeFileSync(questions, readFileSync(questions, 'utf8').replace(/\d+ words, glyphs and edges on .*? px off\./, said));
} else {
  const before = new Map(json('results.json').rows.map(([screen, photo, name, off]) => [`${screen} ${photo} ${name}`, off]));
  const moved = rows.filter((row) => row.off > (before.get(`${row.screen} ${row.photo} ${row.name}`) ?? Infinity) + SLACK);
  for (const row of moved) console.error(`${row.screen}: ${row.name} was ${before.get(`${row.screen} ${row.photo} ${row.name}`)} px off and is now ${row.off}`);
  if (moved.length) process.exitCode = 1;
}
