// The page about SpaceX's two fonts. The specimens, the field and the two drawings stand on the site only. What they say is in docs/FONT.md,
// which GitHub and an agent read, and the drawings are made from its tables.
import { readFileSync } from 'node:fs';

const at = (file) => readFileSync(new URL(`../../../${file}`, import.meta.url), 'utf8');
/** The name keeps SpaceX's logo beside the word "Unofficial", as everywhere on the site. */
const logo = at('assets/spacex-black.svg').trim().replace(/<!--[\s\S]*?-->/, '').replace('<title>SpaceX</title>', '').replace('fill="#000"', 'fill="currentColor" class="solid" role="img" aria-label="The SpaceX logo"');
/** The rows of the table in docs/FONT.md that starts with this column. */
const rows = (column) => at('docs/FONT.md').match(new RegExp(`\\| ${column} \\|.*\\n.*\\n((?:\\|.*\\n)+)`))[1].trim().split('\n').map((row) => row.split('|').slice(1, -1).map((cell) => cell.trim()));

/** A phase and a clock that stood on Crew Dragon's displays, in the frame discovery7. */
const SAMPLE = 'Coast to Trunk Jettison 01:24:51';
const FONTS = [['D-DIN', 'din'], ['Lato', 'lato']];

// D-DIN's makers reserve its name for the files as they published them, so these are those files, under their own names. No other page asks
// for them. Its lines are as high as Lato's, so both stand on one baseline. The size of the words is the width of their box divided by how many em they are wide, which font.js writes.
const style = `<style>
@font-face { font-family: 'D-DIN'; font-weight: 400; font-display: block; src: url('../../assets/d-din-1.0/D-DIN.woff2') format('woff2'); ascent-override: 98.7%; descent-override: 21.3%; line-gap-override: 0%; }
@font-face { font-family: 'D-DIN'; font-weight: 700; font-display: block; src: url('../../assets/d-din-1.0/D-DIN-Bold.woff2') format('woff2'); ascent-override: 98.7%; descent-override: 21.3%; line-gap-override: 0%; }
.din { font-family: 'D-DIN', var(--spx-font-family); }
.din, .lato { font-variant-numeric: normal; }
.specimens { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 40px; }
.specimens li { display: grid; align-content: start; gap: clamp(16px, 8cqi, 32px); padding: 20px 24px 24px; border-radius: var(--round); background: var(--panel); container-type: inline-size; }
.specimens p { color: var(--soft); font-size: 0.9375rem; }
.specimens b { display: block; font-size: min(31cqi, 8.5rem); font-weight: 400; line-height: 1; letter-spacing: -0.02em; white-space: nowrap; }
.specimens div { font-size: clamp(1rem, 5.8cqi, 1.375rem); line-height: 1.4; }
.specimens span { display: block; overflow-wrap: anywhere; }
.specimens .mark { grid-column: 1 / -1; }
.specimens .mark span { display: inline; }
.specimens .mark p { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 24px; }
.specimens svg { width: 100%; height: auto; margin-block: clamp(8px, 4cqi, 40px); }
.text > .yours { display: flex; flex-wrap: wrap; gap: 8px; }
.yours .field { flex: 1 1 300px; min-width: 0; height: 48px; padding-inline: 16px; font: inherit; font-size: 1.125rem; }
.yours .field::placeholder { color: var(--soft); opacity: 1; }
.yours .pick { align-items: stretch; height: 48px; padding: 2px; } .yours .pick button { height: auto; }
.drawn-in { --least: 1.75rem; --most: 5.5rem; margin-top: 8px; }
.drawn-in > div { container-type: inline-size; padding: 14px 16px 18px; }
.drawn-in dt { display: flex; justify-content: space-between; gap: 16px; color: var(--soft); }
.drawn-in small { min-width: 0; overflow: hidden; font-size: inherit; text-overflow: ellipsis; white-space: nowrap; }
.drawn-in dd { margin-top: 4px; display: grid; align-items: center; min-height: calc(var(--most) * 1.2); font-size: clamp(var(--least), calc(99cqi / var(--wide)), var(--most)); line-height: 1.2; white-space: pre-wrap; overflow-wrap: anywhere; }
.drawn-in[data-bold] dd { font-weight: 700; }
.apart { display: grid; grid-template-columns: auto repeat(5, minmax(0, 1fr)); align-items: baseline; gap: 3px; padding: 10px; border-radius: var(--round); background: var(--panel); }
.apart span { padding-inline: 6px 16px; color: var(--soft); font-size: 0.9375rem; }
.apart i { padding-block: 0.06em 0.16em; border-radius: var(--inner); background: var(--paper); font-size: clamp(3.25rem, 12cqi, 7rem); font-style: normal; line-height: 1.1; text-align: center; }
.overlap > div { display: grid; grid-template-columns: min(7.5rem, 40%) minmax(0, 1fr) 2.5rem; align-items: center; gap: 16px; }
.overlap dd { text-align: right; }
.overlap dd:first-of-type { height: 10px; background: linear-gradient(var(--edge), var(--edge)) 0 / calc(var(--at) * 100%) 100% no-repeat var(--panel); }
.overlap > :first-child { font-weight: 700; } .overlap > :first-child dd:first-of-type { --edge: var(--accent); }
@container (max-width: 640px) {
  .specimens { grid-template-columns: minmax(0, 1fr); }
  .specimens li { padding: 16px 16px 20px; }
  .drawn-in { --most: 3.5rem; }
  .apart { grid-template-columns: repeat(5, minmax(0, 1fr)); } .apart span { grid-column: 1 / -1; padding: 4px 6px; } .apart span ~ span { padding-top: 12px; }
}
@media (scripting: none) { .yours { display: none !important; } }
</style>`;

const LETTERS = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789'].map((line) => `<span>${line}</span>`).join('');
const specimens = `<ul class="specimens">${[['The website', ...FONTS[0]], ["Crew Dragon's displays, most likely", ...FONTS[1]]].map(([where, name, kind]) => `<li><p>${where}</p><b class="${kind}">${name}</b><div class="${kind}" aria-hidden="true">${LETTERS}</div></li>`).join('')}<li class="mark"><p><span>The logo, which has no font</span><span>This site is unofficial</span></p>${logo}</li></ul>`;

const field = `<form class="yours"><input class="field" name="words" type="text" maxlength="240" placeholder="${SAMPLE}" aria-label="Your words" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" dir="auto"><div class="pick" role="group" aria-label="Weight"><button type="button" aria-pressed="true">Regular</button><button type="button" aria-pressed="false" data-bold>Bold</button></div></form>
<dl class="strips drawn-in" style="--wide:14.42" data-words>${FONTS.map(([name, kind]) => `<div><dt>${name} <small></small></dt><dd class="${kind}" dir="auto">${SAMPLE}</dd></div>`).join('')}</dl>`;

const apart = () => {
  const letters = rows('Letter');
  return `<div class="apart" role="img" aria-label="${letters.map(([letter, din, lato]) => `${letter}: ${din.toLowerCase()} in D-DIN, ${lato.toLowerCase()} in Lato`).join('. ')}">${FONTS.map(([name, kind]) => `<span>${name}</span>${letters.map(([letter]) => `<i class="${kind}">${letter}</i>`).join('')}`).join('')}</div>`;
};
const overlap = () => `<dl class="strips overlap">${rows('Typeface').map(([name, value]) => `<div><dt>${name}</dt><dd style="--at:${value}" aria-hidden="true"></dd><dd>${value}</dd></div>`).join('')}</dl>`;

/** What stands on the site where docs/FONT.md has a table or a link to the site. A piece that has gone from there stops the build. */
const instead = (html, where, drawing) => {
  if (!where.test(html)) throw new Error(`docs/FONT.md has nothing for ${where}`);
  return html.replace(where, () => drawing);
};
const tableUnder = (id) => new RegExp(`(?<=<h2 id="${id}">(?:(?!<h2)[\\s\\S])*)<div class="table[\\s\\S]*?</table></div>`);
export default {
  before: style + specimens,
  change: (html) => [[/(?<=<h2 id="your-words-in-both">.*?<\/h2>\s*)<p>.*?<\/p>/, field], [tableUnder('how-to-tell-them-apart'), apart()], [tableUnder('how-we-know'), overlap()]].reduce((all, [where, drawing]) => instead(all, where, drawing), html),
  scripts: ['font'],
};
