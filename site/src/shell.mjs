// The frame around every page: a strip on top, the places in a bar that floats over the foot of the page, the menu of the place a page is
// in, and what is on the page down the right side.
import { readFileSync } from 'node:fs';
import { icons } from '../../dist/icons/icons.js';
import { whereIs } from './map.mjs';
import { escape } from './code.mjs';

export const NAME = 'SpaceX Unofficial Design System';
/** Who made this. The foot of every page names them. */
export const MAKER = { name: 'Andreas Kruszakin-Liboska', at: 'https://andreas.vision' };
export const REPO = 'https://github.com/andreaskruszakin/SpaceX';

const stroke = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICONS = {
  menu: stroke('M2.5 5h15M2.5 10h15M2.5 15h15'),
  search: stroke('M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM13 13l4 4'),
  down: stroke('m5 7.5 5 5 5-5'),
  right: stroke('M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5'),
  left: stroke('M16.5 10h-13M9 4.5 3.5 10 9 15.5'),
  close: stroke('m4.5 4.5 11 11M15.5 4.5l-11 11'),
  github: '<svg class="solid" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3"/></svg>',
};

/** One glyph of the system, drawn without waiting for its script. */
export const glyph = (name) => `<svg class="solid" viewBox="0 0 32 32" aria-hidden="true">${icons[name]}</svg>`;

/** SpaceX's own logo, in the color of the text around it. It never stands without the words beside it. */
const logo = readFileSync(new URL('../../assets/spacex-black.svg', import.meta.url), 'utf8').trim().replace(/<!--[\s\S]*?-->/, '').replace('<title>SpaceX</title>', '').replace('fill="#000"', 'fill="currentColor" class="solid" role="img" aria-label="SpaceX"');

// Before anything is drawn: how this person sees the displays, how many stars the repo had last time, and where the menu was left.
const EARLY = `try{const m=localStorage.getItem('mode');if(m)document.documentElement.dataset.mode=m}catch{}`;
const STARS = `try{const s=localStorage.getItem('stars');if(s)document.currentScript.previousElementSibling.lastElementChild.textContent=s.split(' ')[0]}catch{}`;
const PLACE = `(()=>{const m=document.currentScript.parentElement,n=m.querySelector('[aria-current=page]');try{const s=sessionStorage.getItem('menu')?.split(' ');if(s?.[0]==m.dataset.place)m.scrollTop=s[1]}catch{}const r=n?.getBoundingClientRect();if(r&&(r.top<100||r.bottom>innerHeight-110))m.scrollTop+=r.top-innerHeight/2})()`;

/** Where the foot of a page leads: what somebody who got to the end may want next, and isn't in the bar below it. An address with no `:` is a page of ours. */
const WAYS = (version) => [
  ['Frameworks', [['developing/html', 'HTML'], ['developing/react', 'React'], ['developing/vue', 'Vue'], ['developing/tailwind', 'Tailwind CSS']]],
  ['Agents', [['agents/introduction', 'Introduction'], ['agents/design-md', 'DESIGN.md'], ['agents/tools', 'Tools'], ['agents/markdown', 'Markdown']]],
  ['Project', [[REPO, 'GitHub'], ['https://www.npmjs.com/package/spacex-unofficial-design-system', 'npm'], ['news/changelog', `Changelog <i>${version}</i>`], ['help/contributing', 'Contributing']]],
  ['Help', [['help/questions', 'Questions'], ['help/support', 'Getting help'], ['must-know/accessibility', 'Accessibility'], ['must-know/trademarks', 'License']]],
];

/** `site` is the address of the live site, `assets` finds a built file, and `stars` is the count while the site was built. */
export const shell = ({ base, site, version, map, ground, assets, stars }) => {
  const href = (path) => `${base}/${path ? `${path}/` : ''}`;
  const whole = (path) => `${site}${path}`;
  const places = [{ key: '', name: 'Overview', icon: 'orbit', to: '' }, ...map.map((place) => ({ ...place, to: place.groups[0].pages[0][0] }))];
  const row = (page, current) => `<li><a href="${href(page[0])}"${page[0] === current ? ' aria-current="page"' : ''}>${page[0] === current ? '<i></i>' : ''}${escape(page[1])}</a></li>`;

  /** `source` is the file behind the page, `scripts` are the parts of ours it needs, `tags` the elements when they aren't all on it from the start, and `data` is what a search engine reads about it. */
  return async ({ title, name = title, description, body, heads = [], source, markdown, path, scripts = [], tags, data = [], picture = { file: 'social.png', says: `The orbit display of SpaceX's Crew Dragon, rebuilt in ${NAME}` }, index = true }) => {
    const home = path === '';
    const { place, page, before, after } = whereIs(map, path);
    /** A phone shows the first four places. The mark of any other stands on the button that opens the menu. */
    const inMenu = places.findIndex(({ key }) => key === place?.key) > 3;
    const full = home ? `${NAME}: Crew Dragon UI and flight displays` : `${name} | ${NAME}`;
    const here = whole(href(path));
    const crumbs = place && { '@type': 'BreadcrumbList', itemListElement: [[NAME, href('')], [place.name, href(place.groups[0].pages[0][0])], [page.words, href(path)]].filter(([, to], i, all) => all.findIndex((other) => other[1] === to) === i).map(([words, to], i) => ({ '@type': 'ListItem', position: i + 1, name: words, item: whole(to) })) };
    const article = place && { '@type': 'TechArticle', headline: title, description, url: here, image: whole(`${base}/${picture.file}`), author: { '@type': 'Person', name: MAKER.name, url: MAKER.at }, isPartOf: { '@type': 'WebSite', name: NAME, url: whole(href('')) } };
    const facts = [...data, crumbs, article].filter(Boolean);
    const { css, fonts, modules, preload, ground: earth } = await assets(body, scripts, tags);
    // What comes before the list of contents is the head of the page, and the list stands beside the rest.
    const [first, second] = body.includes('<!-- toc -->') ? body.split('<!-- toc -->') : ['', body];
    const toc = heads.length > 1 ? `<nav class="toc" aria-label="On this page"><p>On this page</p><ul>${heads.map((head) => `<li><a href="#${head.id}">${head.words}</a></li>`).join('')}<li class="mark" aria-hidden="true"></li></ul></nav>` : '';
    const turn = (to, words, icon) => (to ? `<a class="${words.toLowerCase()}" href="${href(to.at)}" rel="${words === 'Previous' ? 'prev' : 'next'}">${icon}<span>${words}</span><b>${escape(to.words)}</b></a>` : '');
    // The pages beside this one and its own file belong to the page. The foot under them is the same everywhere, and on the home page it stands over the edge of the Earth.
    const own = [source && [`${REPO}/edit/main/${source}`, 'Edit this page'], markdown && [`${base}/${markdown}`, 'Read it as Markdown']].filter(Boolean);
    const foot = `<footer class="c-foot${home ? ' spx-dark' : ''}">
    ${own.length ? `<ul class="own">${own.map(([to, words]) => `<li><a href="${to}">${words}</a></li>`).join('')}</ul>` : ''}
    ${before || after ? `<nav class="pager" aria-label="Pages beside this one">${turn(before, 'Previous', ICONS.left)}${turn(after, 'Next', ICONS.right)}</nav>` : ''}
    <div class="end">
      <div class="who"><p class="sign">${logo} <span>Unofficial Design System</span></p><p>Made by <a href="${MAKER.at}">${MAKER.name}</a>, a fan.</p><small>Not made or endorsed by SpaceX or NASA. SpaceX, its logo and the names of its vehicles belong to Space Exploration Technologies Corp.</small></div>
      <nav class="ways" aria-label="More pages">${WAYS(version).map(([words, links]) => `<div><b>${words}</b><ul>${links.map(([to, name]) => `<li><a href="${to.includes(':') ? to : href(to)}">${name}</a></li>`).join('')}</ul></div>`).join('')}</nav>
    </div>
    ${home ? '<div class="earth" data-below></div>' : ''}
  </footer>`;
    return `<!doctype html>
<html lang="en" class="spx-white"${scripts.length ? '' : ' data-drawn'}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(full)}</title>
<meta name="description" content="${escape(description)}">
<meta name="author" content="${MAKER.name}">
${index ? `<link rel="canonical" href="${here}">` : '<meta name="robots" content="noindex">'}${markdown ? `\n<link rel="alternate" type="text/markdown" href="${base}/${markdown}">` : ''}
<meta property="og:title" content="${escape(full)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:url" content="${here}">
<meta property="og:image" content="${whole(`${base}/${picture.file}`)}">
<meta property="og:image:alt" content="${escape(picture.says)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${ground.white}">
<script>${EARLY}</script>
<link rel="icon" href="${base}/icon.svg" type="image/svg+xml">
${fonts.map((file) => `<link rel="preload" href="${file}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<style>${css}</style>
${preload.map((file) => `<link rel="modulepreload" href="${file}">`).join('\n')}
${earth ? `<link rel="preload" href="${earth}" as="image" fetchpriority="low" crossorigin>\n` : ''}${modules.map((file) => `<script type="module" src="${file}"></script>`).join('\n')}
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"${base}/*"},{"not":{"href_matches":"${base}/docs/*"}}]},"eagerness":"moderate"}]}</script>
${facts.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': facts }).replaceAll('<', '\\u003c')}</script>` : ''}
</head>
<body data-base="${base}">
<a class="skip" href="#main">Skip to the content</a>
<header class="c-top">
  <a class="c-name" href="${href('')}">${logo} <span>Unofficial Design System</span></a>
  <button class="tool find" type="button" data-search aria-haspopup="dialog">${ICONS.search}<span>Search</span> <kbd></kbd></button>
  <a class="tool stars" href="${REPO}" data-stars>${ICONS.github}<span>Star<em class="hush"> on GitHub, stars so far:</em></span><b>${stars ?? ''}</b></a><script>${STARS}</script>
</header>
<nav class="c-bar" aria-label="Places"><ul>${places.map((item) => `<li><a href="${href(item.to)}"${(home ? '' : place?.key) === item.key ? ' aria-current="true"' : ''}>${(home ? '' : place?.key) === item.key ? '<i></i>' : ''}${glyph(item.icon)}<span>${item.name}</span></a></li>`).join('')}<li class="more"><button type="button" data-menu aria-controls="menu" aria-expanded="false"${inMenu ? ' class="on"' : ''}>${inMenu ? '<i></i>' : ''}${glyph('menu')}<span>Menu</span></button></li></ul></nav>
<aside class="c-menu${place ? '' : ' alone'}" id="menu" aria-label="Menu" data-place="${place?.key ?? ''}">
  <div class="c-menu-top"><b>Menu</b><button class="tool shut" type="button" data-menu aria-label="Close the menu">${ICONS.close}</button></div>
  <nav class="places" aria-label="All places"><ul>${places.map((item) => `<li><a href="${href(item.to)}"${(home ? '' : place?.key) === item.key ? ' aria-current="true"' : ''}>${glyph(item.icon)}${item.name}</a></li>`).join('')}</ul></nav>
  ${place ? `<nav class="pages" aria-label="${place.name}">${place.groups.map(({ label, pages }, i) => (label ? `<p id="group-${i}">${label}</p><ul aria-labelledby="group-${i}">` : '<ul>') + pages.map((item) => row(item, path)).join('') + '</ul>').join('')}</nav>` : ''}
  <script>${PLACE}</script>
</aside>
<div class="c-main">
  <main id="main" class="${home ? 'home' : 'doc'}" tabindex="-1">${home ? body : `${first ? `<div class="head">${first}</div>` : ''}${toc}<div class="text">${second}</div>`}</main>
  ${foot}
</div>
</body>
</html>
`;
  };
};
