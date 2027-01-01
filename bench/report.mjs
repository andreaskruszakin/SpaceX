// Writes the numbers of bench/rows.jsonl into README.md, between the bench marks, and draws assets/weight.svg from the same rows.
//
//   node bench/report.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { systems } from './systems.mjs';

const at = (path) => new URL(path, import.meta.url);
const rows = readFileSync(at('rows.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line));
const setup = JSON.parse(readFileSync(at('setup.json'), 'utf8'));
const middle = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
const FONTS = { 'spacex-unofficial-design-system': 'Lato and Barlow, its own files', astro: 'Roboto, from Google', porsche: 'Porsche Next, from Porsche', webawesome: 'the ones on the device' };

const table = systems
  .map(({ id, name }) => {
    const own = rows.filter((row) => row.id === id);
    return { id, name, kb: middle(own.map((row) => row.kb)), files: middle(own.map((row) => row.files)), seconds: middle(own.map((row) => row.ms)) / 1000, rounds: own.length };
  })
  .sort((a, b) => a.seconds - b.seconds);

const us = table.find((row) => row.id === 'spacex-unofficial-design-system');
const lighter = table.filter((row) => row.kb < us.kb);
const text = `| Library | Drawn after | Downloaded | Files | Typeface |
| --- | --- | --- | --- | --- |
${table.map((row) => `| ${row.id === 'spacex-unofficial-design-system' ? `**${row.name}** ${setup.versions[row.id]}` : `${row.name} ${setup.versions[row.id]}`} | ${row.seconds.toFixed(1)} s | ${Math.round(row.kb)} KB | ${row.files} | ${FONTS[row.id]} |`).join('\n')}

${lighter.map((row) => `${row.name} is lighter, because it sends no typeface.\n\n`).join('')}<details>
<summary>The browser and the machine</summary>

The middle of ${us.rounds} rounds, in turns, in ${setup.browser.replace(/\..*/, '')} on ${setup.machine.replace(/ \d+-Core Processor/, '')}.

</details>`;

const readme = readFileSync(at('../README.md'), 'utf8');
const marks = /<!-- bench -->[\s\S]*<!-- \/bench -->/;
if (!marks.test(readme)) throw new Error('README.md has no bench marks');
writeFileSync(at('../README.md'), readme.replace(marks, `<!-- bench -->\n${text}\n<!-- /bench -->`));

// GitHub shows an SVG as a picture, which can't load anything, so the typeface goes into the file.
const geist = `data:font/woff2;base64,${readFileSync(at('../assets/geist.woff2')).toString('base64')}`;
const LEFT = 190;
const WIDE = 580;
const STEP = 32;
const group = (title, key, format, top) => {
  const most = Math.max(...table.map((row) => row[key]));
  return `<text x="0" y="${top}" class="group">${title}</text>${table
    .map((row, i) => {
      const y = top + 30 + i * STEP;
      const width = Math.round((row[key] / most) * WIDE);
      const mine = row.id === 'spacex-unofficial-design-system';
      return `<text x="0" y="${y}" class="${mine ? 'us' : 'name'}">${row.name}</text><rect x="${LEFT}" y="${y - 14}" width="${width}" height="18" rx="4" class="${mine ? 'bar-us' : 'bar-them'}"/><text x="${LEFT + width + 10}" y="${y}" class="${mine ? 'us' : 'name'}">${format(row[key])}</text>`;
    })
    .join('')}`;
};
const paint = ({ ink, us, them }) => `text{fill:${ink}}.us{fill:${us}}.bar-us{fill:${us}}.bar-them{fill:${them}}`;
const second = 24 + 30 + table.length * STEP + 24;
const height = second + 30 + (table.length - 1) * STEP + 12;
writeFileSync(
  at('../assets/weight.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 ${height}" width="860" height="${height}" role="img" aria-label="Seconds until a button, four tabs and a warning are drawn on a slow phone, and kilobytes downloaded, for ${table.map((row) => `${row.name}: ${row.seconds.toFixed(1)} seconds, ${Math.round(row.kb)} kilobytes`).join('; ')}"><style>@font-face{font-family:Geist;font-weight:400 800;src:url(${geist}) format("woff2")}text{font:400 14px Geist,sans-serif;text-rendering:geometricPrecision}.group{font-size:16px;font-weight:600;letter-spacing:-.01em}.us{font-weight:600}${paint({ ink: '#18191b', us: '#1a5fb4', them: '#cfd1d6' })}@media (prefers-color-scheme:dark){${paint({ ink: '#f2f2f2', us: '#7db4f5', them: '#4a4b4f' })}}</style>${group('Seconds until the page is drawn', 'seconds', (value) => `${value.toFixed(1)} s`, 24)}${group('Kilobytes downloaded', 'kb', (value) => `${Math.round(value)} KB`, second)}</svg>\n`,
);
console.log(text);
