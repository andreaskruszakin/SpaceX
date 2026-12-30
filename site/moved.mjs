// The site lived on GitHub Pages before it had an address of its own. This writes what stands there now: every old page, sending people and
// search engines to the same page on the new site. Run it after `pnpm site`. The files go to out/moved.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { homepage } = JSON.parse(readFileSync(`${root}package.json`, 'utf8'));
const site = homepage.replace(/\/$/, '');
const pages = readdirSync(`${root}site/out`, { recursive: true }).filter((file) => file.endsWith('index.html')).map((file) => file.replace(/index\.html$/, ''));
const tabs = pages.filter((page) => /^components\/(?!introduction)/.test(page)).flatMap((page) => ['examples', 'usage', 'accessibility', 'api'].map((tab) => [`${page}${tab}/`, page]));
for (const [from, to] of [...pages.map((page) => [page, page]), ...tabs]) {
  mkdirSync(`${root}out/moved/${from}`, { recursive: true });
  writeFileSync(`${root}out/moved/${from}index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved to ${site}</title><meta http-equiv="refresh" content="0; url=${site}/${to}"><link rel="canonical" href="${site}/${to}"><p>This page is now at <a href="${site}/${to}">${site}/${to}</a></p></html>\n`);
}
writeFileSync(`${root}out/moved/404.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved to ${site}</title><meta name="robots" content="noindex"><p>The site is now at <a href="${site}/">${site}</a></p><script>location.replace('${site}/' + location.pathname.split('/').slice(2).join('/') + location.hash)</script></html>\n`);
writeFileSync(`${root}out/moved/.nojekyll`, '');
console.log(`out/moved sends ${pages.length + tabs.length} pages to ${site}`);
