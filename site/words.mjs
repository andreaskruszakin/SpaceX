// How much each page says, and where it says too much. Run `node site/build.mjs` first.
//
//   node site/words.mjs                      every page, by place
//   node site/words.mjs evidence             the pages of one place, one by one
//   node site/words.mjs components/gauge     one page, with each text that is too long
//
// It counts what a reader sees on arrival: no code, no table, no live screen, and nothing that is folded.
import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const out = new URL('out/', import.meta.url);
/** The most words in the sentence on top, in a paragraph and in a line of a list. */
export const MOST = { lead: 18, paragraph: 24, line: 18 };
/** The most words on a page of each place. A page people open to read has more room than one they open to look something up. */
export const PAGE = { components: 130, patterns: 200, templates: 60, vehicles: 160, tokens: 320, evidence: 200, designing: 200, developing: 140, agents: 140, 'must-know': 260, help: 260, news: 300 };
/** Written for the person who releases or contributes, not for a reader of the site. */
const FREE = ['news/changelog', 'help/contributing'];

const count = (html) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter((word) => /[\p{L}\d]/u.test(word)).length;
/** Cuts every element that starts with `open` out, with what is inside it. */
const without = (html, open, tag) => {
  let left = html;
  for (let at = left.search(open); at >= 0; at = left.search(open)) {
    const ends = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g');
    ends.lastIndex = at;
    let depth = 0;
    let end = left.length;
    for (let found = ends.exec(left); found; found = ends.exec(left)) {
      depth += found[1] ? -1 : 1;
      if (!depth) {
        end = ends.lastIndex;
        break;
      }
    }
    left = `${left.slice(0, at)} ${left.slice(end)}`;
  }
  return left;
};
/** What a page says: each text with its kind, and the number of words in all of them. */
export const said = (html) => {
  let main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
  main = main.replace(/<(script|style|template|svg|pre|table|button)\b[\s\S]*?<\/\1>/g, ' ');
  for (const name of ['toc', 'pager']) main = without(main, new RegExp(`<nav class="${name}"`), 'nav');
  main = without(main, /<div class="[^"]*\b(?:stage|face|play-bar|panel|code|show|plot|hero|both)\b[^"]*"/, 'div');
  main = without(main, /<dl class="links/, 'dl');
  main = main.replace(/<details[\s\S]*?<\/details>/g, ' ');
  const lead = main.match(/<(div|p) class="lead">([\s\S]*?)<\/\1>/)?.[2] ?? '';
  const rest = main.replace(/<(div|p) class="lead">[\s\S]*?<\/\1>/, ' ').replace(/<h[1-6]\b[\s\S]*?<\/h[1-6]>/g, ' ');
  const texts = [['lead', lead], ...[...rest.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, text]) => ['paragraph', text]), ...[...rest.matchAll(/<(?:li|figcaption|span)\b[^>]*>([\s\S]*?)<\/(?:li|figcaption|span)>/g)].filter(([, text]) => !/<p\b/.test(text)).map(([, text]) => ['line', text])]
    .map(([kind, text]) => ({ kind, words: count(text), text: text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() }))
    .filter(({ words }) => words);
  return { texts, words: count(lead) + count(rest) };
};
export const pages = () =>
  readdirSync(out, { recursive: true })
    .map(String)
    .filter((file) => /^[\w-]+\/.+\/index\.html$/.test(file) && !file.startsWith('examples/'))
    .map((file) => file.replace('/index.html', ''))
    .filter((page) => !FREE.includes(page))
    .sort()
    .map((page) => {
      const { texts, words } = said(readFileSync(new URL(`${page}/index.html`, out), 'utf8'));
      const most = PAGE[page.split('/')[0]];
      return { page, words, most, long: texts.filter(({ kind, words: many }) => many > MOST[kind]), over: words > most };
    });

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const asked = process.argv[2] ?? '';
  const all = pages().filter(({ page }) => page.startsWith(asked));
  if (!asked) {
    const places = Object.groupBy(all, ({ page }) => page.split('/')[0]);
    for (const [place, list] of Object.entries(places)) console.log(`${place.padEnd(12)} ${String(list.length).padStart(3)} pages, ${String(list.reduce((sum, { words }) => sum + words, 0)).padStart(6)} words, ${list.filter(({ over, long }) => over || long.length).length} say too much`);
  }
  for (const { page, words, most, long, over } of asked ? all : []) {
    console.log(`${over || long.length ? '✗' : '✓'} ${page.padEnd(34)} ${String(words).padStart(4)} of ${most}${long.length ? `, ${long.length} too long` : ''}`);
    if (all.length === 1) for (const { kind, words: many, text } of long) console.log(`    ${kind} ${many} of ${MOST[kind]}: ${text}`);
  }
  process.exitCode = all.some(({ over, long }) => over || long.length) ? 1 : 0;
}
