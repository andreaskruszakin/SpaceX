// Tells search engines which pages of the live site changed, so they read them again soon. IndexNow passes it on to Bing, Naver, Seznam,
// Yandex, Yep and Amazon. Google doesn't take part and finds changes by itself.
//
//   node site/indexnow.mjs before.json       what differs from the search index the site had before, once the new one is live
//   node site/indexnow.mjs                   every page, which they allow after a move or a redesign
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Not a secret. The site serves it as a file, which proves that whoever sends this also runs the site. */
export const KEY = '15917170d891cc8e88fcdf3fc903b5dc';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
  const site = JSON.parse(read('../package.json')).homepage.replace(/\/$/, '');
  const built = read('out/search.json');
  const live = () => fetch(`${site}/search.json`, { cache: 'no-store' }).then((answer) => answer.text());
  for (let tries = 0; (await live()) !== built; tries++) {
    if (tries === 20) throw new Error(`${site} still has another version than the one built here`);
    await new Promise((next) => setTimeout(next, 15_000));
  }
  const lines = (text) => new Map(JSON.parse(text).map((page) => [page.u, JSON.stringify(page)]));
  const before = process.argv[2] ? lines(readFileSync(process.argv[2], 'utf8')) : new Map();
  const now = lines(built);
  // A page that is gone counts too: they come for it once more and take it off their list.
  const changed = [...new Set([...before.keys(), ...now.keys()])].filter((page) => before.get(page) !== now.get(page));
  if (changed.length) {
    const urlList = ['', ...changed].map((page) => `${site}/${page}`);
    const { status } = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(site).host, key: KEY, urlList }) });
    console.log(`${urlList.length} pages sent, answer ${status}`);
    if (status !== 200 && status !== 202) process.exitCode = 1;
  } else console.log('No page changed');
}
