// The frame around every page. It is one of the displays in white: a strip on top, the bar along the bottom, a frame with two cut
// corners between them, and inside that Porsche's layout, with the menu on the left and the settings on the right.
import { readFileSync } from 'node:fs';
import { icons } from '../../dist/icons/icons.js';
import { TABS } from './map.mjs';
import { escape } from './code.mjs';

export const NAME = 'SpaceX Unofficial Design System';
/** Who made this. The bar, the foot of the menu and the foot of every page name them. */
const MAKER = { name: 'Andreas Kruszakin', at: 'https://andreas.vision' };
export const REPO = 'https://github.com/andreaskruszakin/spacex-unofficial-design-system';

const stroke = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICONS = {
  menu: stroke('M2.5 5h15M2.5 10h15M2.5 15h15'),
  search: stroke('M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM13 13l4 4'),
  settings: stroke('M2.5 6.5h7M14.5 6.5h3M2.5 13.5h3M10.5 13.5h7M12 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8 11a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'),
  down: stroke('m5 7.5 5 5 5-5'),
  right: stroke('M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5'),
  into: stroke('M5 3.5v5a3 3 0 0 0 3 3h7.5M12 8l3.5 3.5L12 15'),
  close: stroke('m4.5 4.5 11 11M15.5 4.5l-11 11'),
  github: '<svg class="solid" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3"/></svg>',
};

/** One glyph of the system, drawn without waiting for its script. */
export const glyph = (name) => `<svg class="solid" viewBox="0 0 32 32" aria-hidden="true">${icons[name]}</svg>`;

/** SpaceX's own logo, in the color of the text around it. It never stands without the word beside it. */
const logo = readFileSync(new URL('../../assets/spacex-black.svg', import.meta.url), 'utf8').trim().replace(/<!--[\s\S]*?-->/, '').replace('<title>SpaceX</title>', '').replace('fill="#000"', 'fill="currentColor" class="solid" role="img" aria-label="SpaceX"');

// Before anything is drawn: what this person has closed, how they see the displays, and how large. A page that starts open and then closes is a flash.
const EARLY = `(()=>{const r=document.documentElement,w=innerWidth,g=k=>{try{return localStorage.getItem(k)}catch{}};if(w>999&&g('menu')=='closed')r.dataset.start='closed';if(w<1280||g('settings')=='closed')delete r.dataset.end;for(const k of ['size','mode']){const v=g(k);if(v)r.dataset[k]=v}})()`;
// The menu opens where it was left, before it is drawn.
const PLACE = `(()=>{try{const m=document.currentScript.parentElement,s=JSON.parse(sessionStorage.getItem('menu')||'{}');m.querySelectorAll('details').forEach(d=>{if(s.open?.includes(d.dataset.key))d.open=true});m.scrollTop=s.top||0;const n=m.querySelector('[aria-current=page]')?.getBoundingClientRect();if(n&&(n.top<150||n.bottom>innerHeight-90))m.scrollTop+=n.top-innerHeight/2}catch{}})()`;

/** The bar along the bottom, with a glyph of the system for each place. */
const PLACES = [['', 'Overview', 'orbit'], ['components', 'Components', 'avionics'], ['patterns', 'Patterns', 'command'], ['templates', 'Templates', 'screen'], ['tokens', 'Tokens', 'settings'], ['evidence', 'Evidence', 'attitude']];

export const shell = ({ base, version, versions, map, ground }) => {
  const href = (path) => `${base}/${path ? `${path}/` : ''}`;
  const menu = (section, current) =>
    `<details data-key="${section.key}"${section.key === current[0] ? ' open' : ''}><summary>${section.name}${ICONS.down}</summary><ul>${section.pages.map(([slug, words]) => `<li><a href="${href(`${section.key}/${slug}`)}"${section.key === current[0] && slug === current[1] ? ' aria-current="page"' : ''}>${escape(words)}</a></li>`).join('')}</ul></details>`;

  /** `at` is [section, page, tab]. `source` is the file behind the page, for the links at its foot. */
  return ({ title, description, body, at = [], heads = [], source, markdown, home = false, path, settings = false }) => {
    const name = home ? `${NAME}: Crew Dragon's flight displays as web components` : `${title} | ${NAME}`;
    const tabs = at[0] === 'components' && at[2] !== undefined
      ? `<nav class="tabs" aria-label="Pages about ${escape(title.split(':')[0])}">${TABS.map(([slug, words]) => `<a href="${href(`components/${at[1]}${slug ? `/${slug}` : ''}`)}"${slug === at[2] ? ' aria-current="page"' : ''}>${words}</a>`).join('')}</nav>`
      : '';
    return `<!doctype html>
<html lang="en" class="spx-system"${settings ? ' data-end="open"' : ''}${home ? ' data-start="closed"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(name)}</title>
<meta name="description" content="${escape(description)}">
<meta name="author" content="${MAKER.name}">
<meta property="og:title" content="${escape(name)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website">
${process.env.SITE_URL ? `<link rel="canonical" href="${process.env.SITE_URL}${href(path)}">\n<meta property="og:url" content="${process.env.SITE_URL}${href(path)}">\n<meta property="og:image" content="${process.env.SITE_URL}${base}/social.png">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<meta name="theme-color" media="(prefers-color-scheme: light)" content="${ground.white}">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${ground.value}">
<script>${EARLY}</script>
<link rel="icon" href="${base}/icon.svg" type="image/svg+xml">
<link rel="preload" href="${base}/dist/fonts/lato-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}/dist/spacex.css">
<link rel="stylesheet" href="${base}/site.css">
<script type="module" src="${base}/dist/spacex.js"></script>
<script type="module" src="${base}/site.js"></script>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"${base}/*"},{"not":{"href_matches":"${base}/docs/*"}}]},"eagerness":"moderate"}]}</script>
</head>
<body data-base="${base}">
<a class="skip" href="#main">Skip to the content</a>
<header>
  <div class="c-bar">
    <button class="tool" type="button" data-toggle="start" aria-controls="menu" aria-expanded="true" aria-label="Menu">${ICONS.menu}</button>
    <a class="c-name" href="${href('')}">${logo} <span><i>Unofficial</i> <b>Design System</b></span></a>
    <div class="c-tools"><button class="tool find" type="button" data-search aria-haspopup="dialog">${ICONS.search}<span>Search</span> <kbd></kbd></button><a class="tool" href="${REPO}" aria-label="GitHub">${ICONS.github}</a><button class="tool" type="button" data-toggle="end" aria-controls="settings" aria-expanded="false" aria-label="Settings">${ICONS.settings}</button></div>
  </div>
  <div class="c-base">
    <nav aria-label="Places">${PLACES.map(([key, words, name]) => `<a href="${href(key && `${key}/${map.flatMap((group) => group.sections).find((section) => section.key === key).pages[0][0]}`)}"${(home ? '' : at[0]) === key ? ' aria-current="true"' : ''}>${glyph(name)}<span>${words}</span></a>`).join('')}</nav>
    <dl><div><dt>Version</dt><dd>${version}</dd></div><div><dt>License</dt><dd>Apache 2.0</dd></div><div><dt>Made by</dt><dd><a href="${MAKER.at}">${MAKER.name}</a></dd></div></dl>
    <time data-clock></time>
  </div>
</header>
<div class="c-frame" aria-hidden="true"></div>
<aside class="c-start" id="menu" aria-label="Menu">
  <button class="tool shut" type="button" data-toggle="start" aria-label="Close the menu">${ICONS.close}</button>
  <button class="field" type="button" popovertarget="versions" aria-haspopup="true"><span>Version ${version}</span>${ICONS.down}</button>
  <div class="pop" id="versions" popover>${versions.map((item, i) => (i ? `<a href="${REPO}/tree/v${item}/docs">v${item}<span>on GitHub</span></a>` : `<a href="${href('')}" aria-current="true">v${item}<span>this one</span></a>`)).join('')}<a href="${REPO}/releases">All releases</a></div>
  <nav aria-label="Main">${map.map((group) => `<h2>${group.label}</h2>${group.sections.map((section) => menu(section, at)).join('')}`).join('')}</nav>
  <div class="c-foot"><p>A fan project by <a href="${MAKER.at}">${MAKER.name}</a>. SpaceX and NASA didn't make it, don't endorse it and aren't connected to it.</p><p><a href="${REPO}">GitHub</a></p><p><a href="${href('must-know/trademarks')}">License and trademarks</a></p></div>
  <script>${PLACE}</script>
</aside>
<div class="c-main">
  <main id="main" class="${home ? 'home' : 'doc'}" tabindex="-1">${tabs}${body.replace('<!-- toc -->', heads.length > 1 ? `<nav class="toc" aria-labelledby="toc"><h2 id="toc">Table of contents</h2><ul>${heads.map((head) => `<li>${ICONS.into}<a href="#${head.id}">${head.words}</a></li>`).join('')}</ul></nav>` : '')}</main>
  <footer class="c-end-note">
    ${source ? `<p class="acts"><a class="button" href="${REPO}/edit/main/${source}">Edit this page</a>${markdown ? `<a class="button" href="${base}/${markdown}">Read it as Markdown</a>` : ''}</p>` : ''}
    <p>Designed and built by <a href="${MAKER.at}">${MAKER.name}</a>, a design engineer and a fan. SpaceX and NASA didn't make it, don't endorse it and aren't connected to it. SpaceX, the SpaceX logo, Dragon and Crew Dragon are trademarks of Space Exploration Technologies Corp.</p>
    <p>The code is under Apache 2.0. The structure and the layout of these pages follow <a href="https://designsystem.porsche.com">Porsche Design System</a>, and the typeface is <a href="https://www.latofonts.com">Lato</a>.</p>
  </footer>
</div>
<aside class="c-end" id="settings" aria-label="Settings"><button class="tool shut" type="button" data-toggle="end" aria-label="Close the settings">${ICONS.close}</button><section><h2>Global settings</h2><div data-global></div></section></aside>
</body>
</html>
`;
  };
};
