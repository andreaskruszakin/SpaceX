// Tells search engines which pages of the live site changed, so they read them again soon. IndexNow passes it on to Bing, Naver, Seznam,
// Yandex, Yep and Amazon. Google doesn't take part and finds changes by itself.
//
//   node site/indexnow.mjs          what differs from the list sent last time, once the new pages are live
//   node site/indexnow.mjs all      every page, which they allow after a move or a redesign
//
// The list sent last time stands on GitHub Pages, beside the pages that send people on from the old address. Comparing with the live site
// doesn't work: Vercel often has the new pages up before GitHub starts this.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Not a secret. The site serves it as a file, which proves that whoever sends this also runs the site. */
export const KEY = '15917170d891cc8e88fcdf3fc903b5dc';
const LAST = 'https://andreaskruszakin.github.io/SpaceX/sent.json';

/** What a search engine reads of a page: its title, its description and its words. A new file name for a script is no change. */
export const print = (html) => {
  const title = /<title>([^<]*)/.exec(html)?.[1];
  const description = /<meta name="description" content="([^"]*)/.exec(html)?.[1];
  const words = /<main[\s\S]*<\/main>/.exec(html)?.[0].replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  return createHash('sha256').update(JSON.stringify([title, description, words])).digest('hex').slice(0, 16);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = (path) => fileURLToPath(new URL(path, import.meta.url));
  const site = JSON.parse(readFileSync(file('../package.json'), 'utf8')).homepage.replace(/\/$/, '');
  const pages = [...readFileSync(file('out/sitemap.xml'), 'utf8').matchAll(/<loc>([^<]*)/g)].map(([, address]) => address.slice(site.length + 1));
  const now = Object.fromEntries(pages.map((page) => [page, print(readFileSync(file(`out/${page}index.html`), 'utf8'))]));
  const answer = process.argv[2] === 'all' ? undefined : await fetch(LAST);
  // The first time there is no list yet, and every page counts as new.
  if (answer && !answer.ok && answer.status !== 404) throw new Error(`${LAST} answers ${answer.status}`);
  const before = answer?.ok ? await answer.json() : {};
  const sent = (list) => existsSync(file('../out/moved')) && writeFileSync(file('../out/moved/sent.json'), JSON.stringify(list));
  sent(before);
  // A page that is gone counts too: they come for it once more and take it off their list.
  const changed = [...new Set([...Object.keys(before), ...pages])].filter((page) => before[page] !== now[page]);
  const witness = changed.find((page) => page in now);
  for (let tries = 0; witness !== undefined && print(await (await fetch(`${site}/${witness}`, { cache: 'no-store' })).text()) !== now[witness]; tries++) {
    if (tries === 20) throw new Error(`${site}/${witness} still is another version than the one built here`);
    await new Promise((next) => setTimeout(next, 15_000));
  }
  if (changed.length) {
    const urlList = changed.map((page) => `${site}/${page}`);
    const { status } = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(site).host, key: KEY, urlList }) });
    console.log(`${urlList.length} pages sent, answer ${status}`);
    if (status !== 200 && status !== 202) throw new Error('They stay on the list for the next time');
  } else console.log('No page changed');
  sent(now);
}
