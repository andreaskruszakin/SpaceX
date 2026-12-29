// Writes the documentation site to site/out: plain files, no framework. Run `pnpm build` first, the site reads dist/.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { api } from '../dist/cli/docs.js';
import { examples, page as screenPage } from '../scripts/examples.mjs';
import { llms } from '../scripts/meta.mjs';
import { GROUPS } from '../scripts/pages.mjs';
import { home } from './src/home.mjs';
import { code, escape, render } from './src/render.mjs';
import { tokensPage } from './src/tokens.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}site/out/`;
/** Where the site is served from, such as /quietdark on GitHub Pages. */
const base = (process.env.SITE_BASE ?? '').replace(/\/$/, '');
const read = (file) => readFileSync(`${root}${file}`, 'utf8');
const meta = JSON.parse(read('dist/meta.json'));
const results = existsSync(`${root}fidelity/results.json`) ? JSON.parse(read('fidelity/results.json')) : undefined;
const screens = examples();
const REPO = 'https://github.com/andreaskruszakin/quietdark';

rmSync(out, { recursive: true, force: true });
const write = (file, text) => {
  mkdirSync(dirname(`${out}${file}`), { recursive: true });
  writeFileSync(`${out}${file}`, text);
};

const NAV = [
  ['start', 'Get started'],
  ['design', 'Design rules'],
  ['components', 'Components'],
  ['tokens', 'Tokens'],
  ['screens', 'Screens'],
  ['evidence', 'Evidence'],
];
const TOPICS = ['color', 'type', 'layout', 'commands', 'words'];
const TOPIC_NAMES = { color: 'Color', type: 'Type', layout: 'Layout', commands: 'Commands', words: 'Words' };

/** Links between Markdown files on GitHub become links between pages here. */
const link = (href) => {
  if (/^(https?:|#)/.test(href)) return href;
  const [path, hash] = href.split('#');
  const name = path.replace(/^(\.\.\/|\.\/)+/, '').replace(/^docs\//, '');
  const known = { 'EVIDENCE.md': 'evidence', 'TOKENS.md': 'tokens', 'DESIGN.md': 'design', 'START.md': 'start', examples: 'screens' }[name.replace(/\/$/, '')];
  const target = known ?? name.replace(/^examples\/([\w-]+)\.html$/, 'examples/$1').replace(/\.md$/, '');
  return `${base}/${target}${hash ? `#${hash}` : ''}`;
};

export const mark = read('assets/mark.svg').trim().replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg class="s-mark"');

const shell = ({ title, description, body, at = '', side = '', heads = [], wide = false }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${base}/icon.svg" type="image/svg+xml">
<link rel="preload" href="${base}/dist/fonts/lato-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}/dist/quietdark.css">
<link rel="stylesheet" href="${base}/site.css">
<script type="module" src="${base}/dist/quietdark.js"></script>
<script type="module" src="${base}/site.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="s-top">
  <a class="s-brand" href="${base}/">${mark}<span>Quiet Dark</span></a>
  <button class="s-menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Site">${NAV.map(([href, words]) => `<a href="${base}/${href}"${at === href ? ' aria-current="page"' : ''}>${words}</a>`).join('')}<a class="out" href="${REPO}">GitHub</a></nav>
</header>
${wide ? `<main id="main">${body}</main>` : `<div class="s-frame">${side ? `<aside class="s-side"><details open><summary>${at === 'design' ? 'All design rules' : 'All components'}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></summary>${side}</details><script>/* Closed on a phone before it is ever drawn. */ if (matchMedia('(max-width: 1000px)').matches) document.currentScript.previousElementSibling.open = false</script></aside>` : '<div class="s-side"></div>'}<main id="main" class="doc">${body}</main>${heads.length > 1 ? `<nav class="s-here" aria-label="On this page"><p>On this page</p>${heads.map((head) => `<a href="#${head.id}">${head.words}</a>`).join('')}</nav>` : '<div class="s-here"></div>'}</div>`}
<footer class="s-foot">
  <p>Quiet Dark is a fan project. SpaceX and NASA didn't make it, don't endorse it and aren't connected to it. Dragon and Crew Dragon are trademarks of Space Exploration Technologies Corp.</p>
  <p>Version ${meta.version}. Apache 2.0. The structure follows <a href="https://github.com/porsche-design-system/porsche-design-system">Porsche Design System</a>, and the typeface is <a href="https://www.latofonts.com">Lato</a>.</p>
</footer>
</body>
</html>
`;

const sideList = (groups, current) =>
  groups.map(([name, links]) => `<section>${name ? `<h2>${name}</h2>` : ''}<ul>${links.map(([href, words]) => `<li><a href="${base}/${href}"${href === current ? ' aria-current="page"' : ''}>${words}</a></li>`).join('')}</ul></section>`).join('');

// Component pages: the Markdown file, a configurator over it, and the API from the source under it.
const componentGroups = GROUPS.map((group) => [group, meta.pages.filter((page) => page.group === group).map((page) => [`components/${page.slug}`, page.title])]);
for (const page of meta.pages) {
  const [summary, ...rest] = page.body.split('\n\n');
  const { html, heads } = render(rest.join('\n\n'), { live: true, link });
  const reference = render(page.elements.map((tag) => api(meta.elements.find((element) => element.tag === tag))).join('\n'), { link });
  const first = page.examples.find((example) => example.kind === 'example');
  const parts = page.elements.map((tag) => {
    const element = meta.elements.find((item) => item.tag === tag);
    return { tag, attributes: element.attributes.filter((item) => !item.managed && item.type !== 'json') };
  });
  const related = page.related.map((name) => meta.pages.find((item) => item.slug === name)).filter(Boolean);
  const body = `<h1>${page.title}</h1>
<p class="lead">${render(summary).html.replace(/^<p>|<\/p>\s*$/g, '')}</p>
<div class="config${/<qd-(display|bar|strip|seats|forward-view|globe|dialog|column)\b/.test(first.html) ? ' wide' : ''}" data-config='${escape(JSON.stringify(parts)).replaceAll("'", '&#39;')}'><template>${first.html}</template></div>
${html}
<h2 id="api">API</h2>
<div class="api">${reference.html}</div>
${related.length ? `<h2 id="related">Related</h2><ul class="cards">${related.map((item) => `<li><a href="${base}/components/${item.slug}"><b>${item.title}</b><span>${escape(item.summary.split(/(?<=\.) /)[0])}</span></a></li>`).join('')}</ul>` : ''}`;
  write(`components/${page.slug}.html`, shell({ title: `${page.title}, Quiet Dark`, description: page.summary, body, at: 'components', side: sideList(componentGroups, `components/${page.slug}`), heads: [...heads, { id: 'api', words: 'API' }] }));
  write(`docs/components/${page.slug}.md`, `# ${page.title}\n\n${page.body}\n\n## API\n\n${page.elements.map((tag) => api(meta.elements.find((element) => element.tag === tag))).join('\n')}`);
}
/** The first example of a page, without ids or names, since the same page holds many of them. */
const FACES = { icon: 5, chip: 1, level: 3, status: 1, clock: 1, button: 1 };
const face = (page) => {
  if (page.slug === 'display') return screens.find((screen) => screen.name === 'vehicle').html;
  const { html } = page.examples.find((example) => example.kind === 'example');
  const parts = html.replace(/ id="[^"]*"/g, '').split(/\n(?=<)(?!<\/)/);
  return parts.slice(0, FACES[page.slug] ?? 1).join('');
};
write('components/index.html', shell({
  title: 'Components, Quiet Dark',
  description: `${meta.elements.length} elements in ${GROUPS.length} groups.`,
  at: 'components',
  side: sideList(componentGroups),
  body: `<h1>Components</h1><p class="lead">${meta.elements.length} elements on ${meta.pages.length} pages. Each page says when to use one, when to use something else, and which photograph it comes from.</p>
${GROUPS.map((group) => `<h2 id="${group.toLowerCase().replaceAll(' ', '-')}">${group}</h2><ul class="cards faces">${meta.pages.filter((page) => page.group === group).map((page) => `<li><div class="face qd" inert aria-hidden="true"><div>${face(page)}</div></div><a href="${base}/components/${page.slug}"><b>${page.title}</b><span>${escape(page.summary.split(/(?<=\.) /)[0])}</span></a></li>`).join('')}</ul>`).join('')}`,
}));

// Design rules.
const designSide = sideList([['', [['design', 'Overview'], ...TOPICS.map((topic) => [`design/${topic}`, TOPIC_NAMES[topic]])]]], '');
const doc = (file, { at, title, side = '', path }) => {
  const source = read(file);
  const { html, heads } = render(source, { link });
  const description = source.split('\n\n')[1].replace(/[`*[\]]|\([^)]*\)/g, '').slice(0, 155);
  write(`${path}.html`, shell({ title: `${title}, Quiet Dark`, description, body: html, at, side: side.replace(`href="${base}/${path}"`, `href="${base}/${path}" aria-current="page"`), heads }));
  write(file, source);
  return html;
};
doc('docs/DESIGN.md', { at: 'design', title: 'Design rules', side: designSide, path: 'design' });
for (const topic of TOPICS) doc(`docs/design/${topic}.md`, { at: 'design', title: TOPIC_NAMES[topic], side: designSide, path: `design/${topic}` });
doc('docs/START.md', { at: 'start', title: 'Get started', path: 'start' });

// Evidence: the page, with the readings drawn on a live screen where the table stands.
const overlay = () => {
  if (!results) return '';
  const names = [...new Set(results.screens.map(({ screen }) => screen))];
  /** Each part once, with what every photograph of it says: `[name, [photo, off, x, y], …]`. */
  const spots = Object.fromEntries(
    names.map((name) => {
      const found = new Map();
      for (const [, photo, part, off, there] of results.rows.filter(([screen]) => screen === name)) found.set(part, [...(found.get(part) ?? [part]), [photo, off, ...there]]);
      return [name, [...found.values()]];
    }),
  );
  // One word each, so all seven stand on one line beside the contents.
  const short = (name) => `${name[0].toUpperCase()}${name.slice(1).replace('-', ' ')}`;
  return `<div class="readings" data-readings='${escape(JSON.stringify(spots)).replaceAll("'", '&#39;')}'>
<div class="pick" role="group" aria-label="Screen">${names.map((name, i) => `<button type="button" data-screen="${name}" aria-pressed="${i === 0}">${short(name)}</button>`).join('')}</div>
<div class="plot">${names.map((name, i) => `<div data-for="${name}"${i ? ' hidden' : ''}>${screens.find((screen) => screen.name === name).html}</div>`).join('')}<div class="spots"></div></div>
<p class="said" role="status"></p></div>`;
};
const evidence = render(read('docs/EVIDENCE.md'), { link });
write('evidence.html', shell({ title: 'Where the values come from, Quiet Dark', description: 'Which photograph each value was read from, how far off the result is, and what is a guess.', at: 'evidence', heads: evidence.heads, body: evidence.html.replace(/(<h2 id="how-close-it-is">.*?<\/h2>[\s\S]*?<\/p>)/, (part) => `${part}${overlay()}`) }));
write('docs/EVIDENCE.md', read('docs/EVIDENCE.md'));
write('docs/TOKENS.md', read('docs/TOKENS.md'));
write('tokens.html', shell({ title: 'Tokens, Quiet Dark', description: 'Every color, size, space, line, shape and duration, with the photograph it was read from.', at: 'tokens', ...tokensPage(meta.tokens) }));

// Screens.
const SAID = {
  orbit: 'The coast before the engines fire. Drag the Earth, or open the timeline with the button in the corner.',
  map: 'The same orbit laid flat, with a pad for fingers in gloves.',
  'forward-view': 'Out of the front window, with attitude and rates around it.',
  procedure: 'A suit leak check with its commands and one caution.',
  audio: 'Sound for one seat at a time.',
  cabin: 'Light, and which displays are asleep.',
  vehicle: 'Every system at once. Color marks what to look at.',
  console: 'Three displays over their keys.',
};
/** A command on a screen needs the two keys that answer it. */
const ANSWER = '<div class="answer"><qd-keys label="Answer" columns="2" lip="red"><qd-key label="Cancel" icon="cancel" action="cancel"></qd-key><qd-key label="Execute" icon="execute" action="execute"></qd-key></qd-keys></div>';
const order = ['orbit', 'forward-view', 'procedure', 'vehicle', 'map', 'audio', 'cabin', 'console'];
write('screens.html', shell({
  title: 'Screens, Quiet Dark',
  description: 'Eight finished flight displays to start from.',
  at: 'screens',
  wide: true,
  body: `<div class="s-wrap"><h1>Screens</h1><p class="lead">Eight finished displays. Each one works here, opens alone, and prints as a file you can change.</p></div>
${order.map((name) => screens.find((screen) => screen.name === name)).map((screen) => `<section class="s-screen" id="${screen.name}"><div class="s-wrap"><h2>${screen.title}</h2><p>${SAID[screen.name]}</p><p class="acts"><a class="button" href="${base}/examples/${screen.name}">Open it alone</a><span class="command">npx quietdark screen ${screen.name}</span></p></div><div class="s-show">${screen.html}${['forward-view', 'procedure'].includes(screen.name) ? ANSWER : ''}</div></section>`).join('')}`,
}));
for (const screen of screens) write(`examples/${screen.name}.html`, screenPage(screen, { css: `${base}/dist/quietdark.css`, js: `${base}/dist/quietdark.js` }));

write('index.html', shell({ title: 'Quiet Dark, the flight displays of Crew Dragon as web components', description: "An unofficial design system rebuilt from photographs of Crew Dragon's flight displays.", wide: true, body: home({ base, meta, results, screens, code }) }));
write('404.html', shell({ title: 'No page here, Quiet Dark', description: 'No page here.', body: `<h1>No page here</h1><p class="lead">The address leads nowhere. The components are the most likely place.</p><p><a class="button" href="${base}/components">See the components</a></p>` }));

write('llms.txt', llms({ version: meta.version, pageList: meta.pages, elements: meta.elements }, `${base}/docs/`));
write('icon.svg', read('assets/mark.svg'));
write('.nojekyll', '');
cpSync(`${root}site/src/site.css`, `${out}site.css`);
for (const file of ['quietdark.css', 'quietdark.js', 'earth.webp', 'fonts']) cpSync(`${root}dist/${file}`, `${out}dist/${file}`, { recursive: true });
await build({ entryPoints: [`${root}site/src/site.js`], outfile: `${out}site.js`, bundle: true, minify: true, format: 'esm', target: 'es2022', logLevel: 'warning' });
console.log(`site/out is ready: ${readdirSync(`${out}components`).length + readdirSync(out).filter((file) => file.endsWith('.html')).length + TOPICS.length + screens.length} pages`);
