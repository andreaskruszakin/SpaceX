// Writes the documentation site to site/out: plain files, no framework. Run `pnpm build` first, the site reads dist/.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { api } from '../dist/cli/docs.js';
import { tools as toolList } from '../dist/cli/mcp.js';
import { ANSWER, examples, page as screenPage } from '../scripts/examples.mjs';
import { llms } from '../scripts/meta.mjs';
import { GROUPS, readPatterns } from '../scripts/pages.mjs';
import { KEY } from './indexnow.mjs';
import { bundle } from './src/assets.mjs';
import { bare, home, INSTALL, MARKS } from './src/home.mjs';
import { siteMap, whereIs } from './src/map.mjs';
import { TITLES } from './src/titles.mjs';
import { code, configurable, escape, render, section, slug, verdict } from './src/render.mjs';
import { designPage } from './src/design-md.mjs';
import { FIGURES } from './src/figures.mjs';
import fontPage from './src/figures/font.mjs';
import { ICONS, MAKER, NAME, REPO, shell } from './src/shell.mjs';
import { tokensIntroduction, tokensPage } from './src/tokens.mjs';
import { hero, lineUp, VEHICLES } from './src/vehicles.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}site/out/`;
const read = (file) => readFileSync(`${root}${file}`, 'utf8');
/** The folder the site is served from, when it isn't the top of its address. */
const base = (process.env.SITE_BASE ?? '').replace(/\/$/, '');
/** The address of the live site. A copy of the site names it as the original, so a search engine sends people to one place. */
const site = (process.env.SITE_URL ?? JSON.parse(read('package.json')).homepage).replace(/\/$/, '');
const meta = JSON.parse(read('dist/meta.json'));
const results = existsSync(`${root}fidelity/results.json`) ? JSON.parse(read('fidelity/results.json')) : undefined;
const ORDER = ['cockpit', 'orbit', 'ascent', 'forward-view', 'docking', 'procedure', 'vehicle', 'propulsion', 'mechanisms', 'map', 'audio', 'cabin', 'console'];
const screens = ORDER.map((name) => examples().find((screen) => screen.name === name));
const patterns = readPatterns();
const map = siteMap({ meta, groups: GROUPS, patterns, screens, tokens: meta.tokens, vehicles: VEHICLES });

rmSync(out, { recursive: true, force: true });
const write = (file, text) => {
  mkdirSync(dirname(`${out}${file}`), { recursive: true });
  writeFileSync(`${out}${file}`, text);
};
const assets = await bundle({ root, out: `${out}assets/`, base, elements: meta.elements });
/** How many stars the repo has. Only the host asks, so a build on a laptop or in a test is the same every time. */
const stars = process.env.VERCEL ? await fetch(`https://api.github.com/repos/${REPO.split('/').slice(-2).join('/')}`, { signal: AbortSignal.timeout(4000) }).then((answer) => answer.json()).then((repo) => repo.stargazers_count || undefined, () => undefined) : undefined;
const draw = shell({ base, site, version: meta.version, map, ground: meta.tokens.color.canvas, assets, stars });
const found = [];
/** Every page with its name and its description, as a list of search results shows them. */
const listed = new Map();
const drawn = [];
const text = (html) => html.replace(/<(style|script|template)[\s\S]*?<\/\1>/g, ' ').replace(/<button[\s\S]*?<\/button>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ (?=[.,;:)?])/g, '').trim();
/** How tall each live example will be, for the page to hold until it has drawn. */
const heights = JSON.parse(read('site/heights.json'));
const held = (path, body) => {
  let i = 0;
  const settings = heights[path]?.[0]?.[2];
  return body.replace(/ data-stage>/g, (found) => {
    const [phone, desk] = heights[path]?.[i++] ?? [];
    return phone ? ` data-stage style="--tall:${phone}px;--tall-desk:${desk}px">` : found;
  }).replace(' data-config=', (found) => (settings ? ` style="--settings:${settings}px"${found}` : found));
};
/** What each page is called. A link that shows the name of its Markdown file on GitHub shows this here. */
const titles = new Map(map.flatMap(({ name, groups }) => groups.flatMap(({ pages }) => pages.map(([page, title]) => [`${base}/${page}/`, title.startsWith('All ') ? name : title]))));
const named = (html) => html.replace(/<a href="([^"#]+)([^"]*)">[\w/]+\.md<\/a>/g, (link, page, hash) => (titles.has(page) ? `<a href="${page}${hash}">${titles.get(page)}</a>` : link));
/** One page, and its line in the list that the search reads. */
const put = (path, { words, ...page }) => {
  page.body = named(page.body);
  [page.name = page.title, page.description] = [TITLES[path]?.[0] ?? page.name, TITLES[path]?.[1] ?? page.description];
  listed.set(path, page);
  drawn.push(draw({ path, ...page, body: held(path, page.body) }).then((html) => write(`${path ? `${path}/` : ''}index.html`, html)));
  const { place } = whereIs(map, path);
  if (place) found.push({ u: `${path}/`, t: page.title, c: place.name, h: (page.heads ?? []).map((head) => [head.id, text(head.words)]), x: (words ?? text(page.body.replace(/<h1[\s\S]*?<\/h1>/, '').replace(/<div class="stage[\s\S]*?<\/pre>|<pre>[\s\S]*?<\/pre>/g, ' '))).slice(0, 2400) });
};

/** Where the headings of our long files ended up, since a file on GitHub is several pages here. */
const PARTS = {
  'docs/START.md': { '': 'developing/introduction', install: 'developing/introduction', 'in-a-page': 'developing/html', 'with-a-bundler': 'developing/bundler', react: 'developing/react', vue: 'developing/vue', tailwind: 'developing/tailwind', 'with-an-agent': 'agents/introduction' },
  'docs/EVIDENCE.md': { '': 'evidence/closeness', 'how-close-it-is': 'evidence/closeness', 'the-frames': 'evidence/photographs', 'the-screens': 'evidence/photographs', 'how-a-number-was-read': 'evidence/photographs', 'the-forward-view-is-a-camera': 'evidence/geometry', 'at-a-docking': 'evidence/geometry', 'at-a-launch': 'evidence/geometry', 'at-the-hooks': 'evidence/geometry', 'at-the-pipes': 'evidence/geometry', 'the-globe-the-map-and-the-orbit': 'evidence/geometry', 'the-vehicle-screen': 'evidence/geometry', 'what-spacex-has-said': 'evidence/engineers', 'where-we-used-a-standard': 'evidence/engineers', 'what-is-a-guess': 'evidence/guesses', 'where-the-blue-comes-from': 'evidence/color' },
  'docs/VEHICLES.md': { '': 'vehicles/introduction', ...Object.fromEntries(VEHICLES.map(({ name }) => [name, `vehicles/${name}`])), 'the-seat': 'vehicles/introduction', 'the-docking-port': 'vehicles/introduction', 'the-light': 'vehicles/introduction' },
  'docs/TOKENS.md': { '': 'tokens/introduction', ...Object.fromEntries(Object.keys(meta.tokens).map((key) => [key, `tokens/${key}`])) },
};
const FILES = {
  'README.md': '', 'docs/DESIGN.md': 'designing/introduction', 'docs/CHANGELOG.md': 'news/changelog', 'docs/QUESTIONS.md': 'help/questions', 'docs/FONT.md': 'evidence/font', 'docs/ACCESSIBILITY.md': 'must-know/accessibility', 'docs/TRADEMARKS.md': 'must-know/trademarks',
  'SECURITY.md': 'must-know/security', 'SUPPORT.md': 'help/support', 'CONTRIBUTING.md': 'help/contributing', 'docs/components': 'components/introduction', examples: 'templates/introduction',
};
/** Links between Markdown files on GitHub become links between pages here. What has no page here leads to GitHub. */
const linkFrom = (file) => (href) => {
  // A heading of the same file may be on another page here.
  if (/^(https?:|mailto:)/.test(href) || (href[0] === '#' && !PARTS[file]?.[href.slice(1)])) return href;
  const [path, hash = ''] = href.split('#');
  const target = path ? normalize(join(dirname(file), path)).replace(/\/$/, '') : file;
  const at = (page, id) => `${base}/${page ? `${page}/` : ''}${id ? `#${id}` : ''}`;
  if (PARTS[target]) {
    const page = PARTS[target][hash] ?? PARTS[target][''];
    // A section that has a page to itself lost its heading: the page is the section. Several on one page keep theirs.
    const shared = hash && Object.values(PARTS[target]).filter((other) => other === page).length > 1 && page !== PARTS[target][''];
    return at(page, shared ? hash : '');
  }
  if (target in FILES) return at(FILES[target], hash);
  const [, kind, name] = target.match(/^docs\/(components|design|patterns)\/([\w-]+)\.md$/) ?? target.match(/^(examples)\/([\w-]+)\.html$/) ?? [];
  if (name) return at(`${{ design: 'designing', examples: 'templates' }[kind] ?? kind}/${name}`, hash);
  return `${REPO}/${existsSync(`${root}${target}`) && !/\.\w+$/.test(target) && target !== 'LICENSE' && target !== 'NOTICE' ? 'tree' : 'blob'}/main/${target}${hash ? `#${hash}` : ''}`;
};
/** The first sentences of a page, as many as a search engine shows, and never half a word. */
const describe = (markdown) => {
  const words = text(render(markdown.split('\n\n').find((part) => /^(?!```)[A-Z`*]/.test(part)) ?? '').html);
  const whole = words.split(/(?<=[.?!]) /).reduce((all, one) => (all && `${all} ${one}`.length > 155 ? all : `${all} ${one}`.trim()), '');
  return whole.length <= 160 ? whole : `${whole.slice(0, 156).replace(/\s+\S*$/, '')} …`;
};

/** Puts the pictures of a page right under the headings they belong to. */
const pictured = (path, words) =>
  Object.entries(FIGURES[path] ?? {}).reduce((all, [id, drawing]) => {
    const at = new RegExp(`<h[2-4] id="${id}">.*?</h[2-4]>`);
    if (!at.test(all)) throw new Error(`${path} has no heading #${id} for its picture`);
    return all.replace(at, (head) => head + drawing);
  }, words);

/** A Markdown file, or some of its sections, as one page. */
const fromFile = (path, title, file, { sections, live = false, change = (html) => html, before = '', after = '', markdown = file.startsWith('docs/') ? file : undefined, lead = true, ...more } = {}) => {
  const whole = read(file).replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^# .*\n+/, '');
  const source = (sections ? sections.map((name) => section(whole, name, sections.length > 1)).join('\n\n') : whole).trim();
  // The first paragraph is the lead, when the page opens with one.
  const [first, ...rest] = source.split('\n\n');
  const prose = (part) => /^(?!```)[A-Z`*"]/.test(part ?? '');
  const opens = lead && prose(first);
  // A second one belongs to it, when the list of what is on the page would come between the two.
  const leads = opens ? [first, ...(prose(rest[0]) && /^## /.test(rest[1] ?? '') ? rest.splice(0, 1) : [])].join('\n\n') : '';
  const { html: words, heads } = render((opens ? rest : [first, ...rest]).join('\n\n'), { live, link: linkFrom(file) });
  const html = pictured(path, words);
  put(path, { title, description: describe(source), heads, scripts: live || Object.values(FIGURES[path] ?? {}).some((drawing) => drawing.includes('<spx-')) ? ['docs'] : [], ...more, source: file, markdown, body: `<h1>${title}</h1>${opens ? `<div class="lead">${render(leads, { link: linkFrom(file) }).html}</div>` : ''}<!-- toc -->${before}${change(html)}${after}` });
  if (markdown) write(markdown, read(markdown));
};
/** A card is a picture and a name. Where the picture can't say when to take it, a few words do. */
const cards = (items, kind = '') => `<ul class="cards ${kind}">${items.map(({ href, title, words = '', face = '' }) => `<li>${face}<a href="${base}/${href}/"><b>${title}</b>${words && `<span>${words}</span>`}</a></li>`).join('')}</ul>`;
/** What a reader only needs when they ask for it. The heading stays in the list beside the page, and a link to it opens it. */
const fold = (title, html) => ({ heads: [{ id: slug(title), words: title }], html: `<details class="fold"><summary><h2 id="${slug(title)}">${title}</h2>${ICONS.down}</summary><div>${html}</div></details>` });

// News
fromFile('news/changelog', 'Changelog', 'docs/CHANGELOG.md');
fromFile('news/limits', "What it doesn't do", 'README.md', { sections: ["What it doesn't do"], lead: false });

// Designing
const TOPICS = { color: 'Color', type: 'Type', layout: 'Layout', commands: 'Commands', motion: 'Motion', words: 'Words' };
fromFile('designing/introduction', 'Design rules', 'docs/DESIGN.md');
for (const [topic, title] of Object.entries(TOPICS)) fromFile(`designing/${topic}`, title, `docs/design/${topic}.md`);

// Developing
/** A box, for the one way to install that has no mark of its own. */
const BOX = 'M12 1 22 6.5v11L12 23 2 17.5v-11ZM12 3.3 5.2 7 12 10.8 18.8 7ZM4 8.7v7.6l7 3.9v-7.6ZM20 8.7l-7 3.9v7.6l7-3.9Z';
const START = 'docs/START.md';
fromFile('developing/introduction', 'Get started', START, {
  sections: ['Install'],
  lead: false,
  after: `<h2 id="pick-yours">Pick yours</h2>${cards([['html', 'HTML'], ['bundler', 'Bundler'], ['react', 'React'], ['vue', 'Vue'], ['tailwind', 'Tailwind CSS']].map(([page, title]) => ({ href: `developing/${page}`, title, face: `<div class="face mark"><svg class="solid" viewBox="0 0 24 24" aria-hidden="true"><path d="${MARKS[title] ?? BOX}"/></svg></div>` })), 'faces marks')}`,
});
for (const [slug, title, name] of [['html', 'HTML', 'In a page'], ['bundler', 'Bundler', 'With a bundler'], ['react', 'React', 'React'], ['vue', 'Vue', 'Vue'], ['tailwind', 'Tailwind CSS', 'Tailwind']]) fromFile(`developing/${slug}`, title, START, { sections: [name] });
fromFile('developing/speed', 'Loading speed', 'README.md', { sections: ['How fast it loads'], lead: false, change: (html) => html.replace(/<p><img[^>]*><\/p>/, '') });

// Agents
fromFile('agents/introduction', 'For agents', START, { sections: ['With an agent'], lead: false, before: '<p class="lead">One command tells the agents in your project how the system works.</p>', change: (html) => html.replace('</p>', `</p>${code(INSTALL, 'sh')}<p>Then:</p>`) });
// The file for an agent without the package. It lies at the top of the site, where an agent looks for one.
const DESIGN = read('DESIGN.md');
const GREENHOUSE = 'photos/greenhouse-built-from-design-md';
put('agents/design-md', {
  title: 'DESIGN.md', source: 'scripts/design.mjs', picture: { file: `${GREENHOUSE}.webp`, says: 'A status screen for a greenhouse that an agent built from the file alone' },
  ...designPage(DESIGN, { base, site, photo: GREENHOUSE }),
});
write('DESIGN.md', DESIGN);
const tools = toolList(meta).map(({ name, description }) => `| \`${name}\` | ${description} |`).join('\n');
const toolPage = render(`## The tools\n\n| Tool | What it answers |\n| --- | --- |\n${tools}\n\n## Without MCP\n\nThe command gives the same answers.\n\n\`\`\`sh\nnpx spacex-unofficial-design-system rules color\nnpx spacex-unofficial-design-system component spx-button\nnpx spacex-unofficial-design-system pattern alerts\nnpx spacex-unofficial-design-system screen orbit\nnpx spacex-unofficial-design-system check src\n\`\`\``);
put('agents/tools', { title: 'Tools', description: `The tools an agent gets over the Model Context Protocol: ${toolList(meta).map(({ name }) => name).join(', ')}.`, heads: toolPage.heads, source: 'src/cli/mcp.ts', body: `<h1>Tools</h1><p class="lead">\`npx spacex-unofficial-design-system init\` adds them over <a href="https://modelcontextprotocol.io">MCP</a>. </p><!-- toc -->${toolPage.html}`.replace(/`([^`]+)`/, '<code class="short">$1</code>') });
put('agents/markdown', {
  title: 'Markdown', description: 'Every component and pattern as a plain Markdown file, and one file that lists them.', heads: [{ id: 'start-here', words: 'Start here' }, { id: 'every-component', words: 'Every component' }, { id: 'every-pattern', words: 'Every pattern' }],
  body: `<h1>Markdown</h1><p class="lead">Every component and pattern as a file, for an agent that can't run a command.</p><!-- toc --><h2 id="start-here">Start here</h2><ul><li><a href="${base}/llms.txt">llms.txt</a> has the rules that always hold and a line on every element</li><li><a href="${base}/docs/DESIGN.md">docs/DESIGN.md</a> says which element to pick</li><li><a href="${base}/DESIGN.md">DESIGN.md</a> has the look in plain HTML and CSS, for an agent without the package</li><li><a href="${base}/docs/TOKENS.md">TOKENS.md</a> lists every value with its source</li></ul><h2 id="every-component">Every component</h2><ul class="files">${meta.pages.map((page) => `<li><a href="${base}/docs/components/${page.slug}.md">${page.slug}.md</a></li>`).join('')}</ul><h2 id="every-pattern">Every pattern</h2><ul class="files">${patterns.map(({ slug }) => `<li><a href="${base}/docs/patterns/${slug}.md">${slug}.md</a></li>`).join('')}</ul>`,
});

/** Pictures of the screens, for a link to one of them and for a search for images. */
const SHOTS = Object.fromEntries(screens.filter(({ name }) => existsSync(`${root}docs/images/${name}.webp`)).map(({ name }) => [name, `photos/crew-dragon-${name}-display.webp`]));
/** The cabin on a card is its picture. A page of cards has no use for three displays and a camera. Where it leads the page it comes before the scripts, and a phone gets the small one. */
const SMALL = `${base}/photos/crew-dragon-cockpit-display-phone.webp`;
const COCKPIT = `<img src="${SMALL}" width="900" height="506" loading="lazy" alt="">`;
const LEADS = `<img src="${base}/${SHOTS.cockpit}" srcset="${SMALL} 900w, ${base}/${SHOTS.cockpit} 1920w" sizes="(max-width: 700px) 300px, 1100px" width="1920" height="1080" fetchpriority="high" alt="">`;

/** The first example of a page, without ids or names, since the same page holds many of them. */
const FACES = { icon: 5, chip: 1, level: 3, status: 1, clock: 1, button: 1 };
const face = (page) => {
  if (page.slug === 'display') return screens.find((screen) => screen.name === 'vehicle').html;
  const { html } = page.examples.find((example) => example.kind === 'example');
  return html.replace(/ id="[^"]*"/g, '').split(/\n(?=<)(?!<\/)/).slice(0, FACES[page.slug] ?? 1).join('');
};
const small = (html, name) => `<div class="face small spx spx-dark" inert aria-hidden="true"${name ? ` data-demo="${name}"` : ''}><div>${html}</div></div>`;
/** An element as a picture of itself. The cabin is its photograph: a page of cards has no use for three displays and a camera. */
const picture = (page) => (page.slug === 'cockpit' ? `<div class="face whole spx-dark" inert aria-hidden="true">${COCKPIT}</div>` : small(face(page), page.slug));
/** A screen the size of a stamp. */
const thumbnail = (name) => `<div class="face whole"><img src="${base}/photos/screens/${name}.webp" width="640" height="360" loading="lazy" alt=""></div>`;

// Components: one page each, with the element to try on top. The API comes from the source.
/** One element to set up. An example that shows several of a kind keeps the first, and the examples under it have them all. */
const alone = (html) => {
  const parts = html.split(/\n(?=<)(?!<\/)/);
  const kind = (part) => part.match(/^<[\w-]+/)?.[0];
  return parts.every((part) => kind(part) === kind(parts[0])) ? parts[0] : html;
};
const WIDE = /<spx-(cockpit|display|bar|strip|seats|forward-view|globe|dialog|column|timeline)\b/;
const links = (label, items) => (items.length ? `<div><dt>${label}</dt><dd>${items.map(([href, words]) => `<a href="${base}/${href}/">${words}</a>`).join('')}</dd></div>` : '');
for (const page of meta.pages) {
  const file = `docs/components/${page.slug}.md`;
  const link = linkFrom(file);
  const used = new Set();
  const md = (source, more) => render(source, { live: true, link, used, ...more });
  const part = (name) => section(page.body, name).trim();
  const elements = page.elements.map((tag) => meta.elements.find((item) => item.tag === tag));
  const parts = elements.map(({ tag, attributes }) => ({ tag, attributes: attributes.filter((item) => !item.managed && item.type !== 'json') }));
  const first = alone(page.examples.find((example) => example.kind === 'example').html);
  const has = (html) => page.elements.some((tag) => new RegExp(`<${tag}\\b`).test(html));
  /** What to take instead: a picture of each, and when. A line that names no other element stays a line. */
  const [list, tree = ''] = part('Use something else when').split(/\n\n(?=```)/);
  const instead = list.split(/^- /m).slice(1).map((line) => {
    const other = meta.pages.find((item) => item !== page && item.elements.some((tag) => line.includes(`\`${tag}\``)));
    return { line, other, when: line.split(/(?<=\.)\s/)[0].replace(/\.$/, '') };
  });
  const chosen = instead.filter(({ other }, i, all) => other && all.findIndex((one) => one.other === other) === i);
  const left = instead.filter((one) => !chosen.includes(one));
  const choice = `<ul class="cards faces choice"><li class="this">${picture(page)}<div><b>${verdict('right')}${page.title}</b>${md(part('Use it for').replace(/^- /gm, '').replace(/\n/g, '\n\n')).html}</div></li>${chosen.map(({ other, when }) => `<li>${picture(other)}<a href="${base}/components/${other.slug}/"><b>${other.title}</b><span>${md(when).html.replace(/<\/?p>/g, '')}</span></a></li>`).join('')}</ul>${left.length ? md(left.map(({ line }) => `- ${line.trim()}`).join('\n')).html : ''}${md(tree).html}`;
  const seen = screens.filter(({ html }) => has(html));
  const related = [
    links('Components', page.related.map((name) => meta.pages.find((item) => item.slug === name)).filter((item) => item && !chosen.some(({ other }) => other === item)).map((item) => [`components/${item.slug}`, item.title])),
    links('Patterns', patterns.filter((pattern) => pattern.elements.some((tag) => page.elements.includes(tag))).map((pattern) => [`patterns/${pattern.slug}`, pattern.title])),
  ].join('');
  const sections = [
    md(`## Examples\n\n${part('Examples')}`),
    { heads: [{ id: 'when', words: 'When to use it' }], html: `<h2 id="when">When to use it</h2>${choice}` },
    md(`## Right and wrong\n\n${part('Right and wrong')}`),
    // One element on a page has its description on top of it already.
    md(`## API\n\n${elements.map((element) => api(elements.length > 1 ? element : { ...element, description: '' }).replace(/^\*\*(.+)\*\*$/gm, '#### $1')).join('\n')}`, { live: false, wide: 'props' }),
    ...(seen.length ? [{ heads: [{ id: 'screens', words: 'On these screens' }], html: `<h2 id="screens">On these screens</h2>${cards(seen.map((screen) => ({ href: `templates/${screen.name}`, title: screen.title, face: thumbnail(screen.name) })), 'faces shots')}` }] : []),
    ...(related ? [{ heads: [{ id: 'related', words: 'Related' }], html: `<h2 id="related">Related</h2><dl class="links strips">${related}</dl>` }] : []),
    fold('Accessibility', `${md(part('Accessibility')).html}${md('[How all of it is tested](../ACCESSIBILITY.md)').html}`),
    fold('Where it comes from', md(part('Where it comes from')).html),
  ];
  put(`components/${page.slug}`, {
    title: page.title, name: `${page.title} web component${page.elements.length > 1 ? 's' : ''}`, description: describe(page.summary), heads: sections.flatMap(({ heads }) => heads), source: file, markdown: file, scripts: ['docs'],
    body: `<h1>${page.title}</h1><div class="lead">${render(page.summary, { link }).html}</div>${configurable(first, parts, WIDE.test(first))}<!-- toc -->${sections.map(({ html }) => html).join('')}`,
  });
  write(file, `# ${page.title}\n\n${page.body}\n\n## API\n\n${elements.map(api).join('\n')}`);
}
put('components/introduction', {
  title: 'Components', description: `${meta.elements.length} web components for flight displays in ${GROUPS.length} groups, from gauges, clocks and telemetry to a globe, an attitude ball and a cockpit in 3D.`,
  heads: GROUPS.map((group) => ({ id: slug(group), words: group })),
  body: `<h1>Components</h1><p class="lead">${meta.elements.length} elements, each live on its own page.</p><!-- toc -->${GROUPS.map((group) => `<h2 id="${slug(group)}">${group}</h2>${cards(meta.pages.filter((page) => page.group === group).map((page) => ({ href: `components/${page.slug}`, title: page.title, face: picture(page) })), 'faces')}`).join('')}`, scripts: ['docs'],
});

// Patterns
put('patterns/introduction', {
  title: 'Patterns', description: 'How the elements work together: commands, alerts, procedures, telemetry, time and navigation, and what space changes about all of it.',
  body: `<h1>Patterns</h1><p class="lead">Several elements doing one job.</p>${cards(patterns.map((item) => ({ href: `patterns/${item.slug}`, title: item.title, face: small(item.examples[0].html.replace(/ id="[^"]*"/g, '')) })), 'faces')}`, scripts: ['docs'],
});
for (const pattern of patterns) {
  const file = `docs/patterns/${pattern.slug}.md`;
  const uses = pattern.elements.map((tag) => meta.elements.find((element) => element.tag === tag)).filter((element, i, all) => all.findIndex((other) => other.page === element.page) === i);
  fromFile(`patterns/${pattern.slug}`, pattern.title, file, { live: true, after: `<h2 id="elements-in-it">Elements in it</h2>${cards(uses.map((element) => { const page = meta.pages.find((item) => item.slug === element.page); return { href: `components/${page.slug}`, title: page.title, face: picture(page) }; }), 'faces')}` });
}

// Templates
const SAID = {
  orbit: 'The coast before the engines fire.',
  map: 'The same orbit laid flat.',
  'forward-view': 'Out of the front window, with attitude and rates.',
  ascent: 'From the pad to orbit, second by second, as Crew-2 flew it.',
  docking: 'A small docking simulator: the last twenty meters to the station, by itself or by hand.',
  procedure: 'A suit leak check with its commands and one caution.',
  audio: 'Sound for one seat at a time.',
  cabin: 'Light, and which displays are asleep.',
  vehicle: 'Every system at once.',
  mechanisms: 'The hooks and latches that hold the craft to the station.',
  propulsion: 'Helium, six tanks and the valves between them.',
  console: 'Three displays over their keys, laid flat.',
  cockpit: 'The interior of Crew Dragon in three dimensions, with every display and key at work.',
};
/** What stands under a screen on its page, on the same dark ground. */
const UNDER = { 'forward-view': ANSWER, docking: ANSWER, procedure: ANSWER, propulsion: ANSWER, ascent: '<div class="answer"><spx-handle></spx-handle></div>' };
/** Where a screen can go to: a launch in seconds after liftoff, the mechanisms by the names in `site/src/mechanisms.js`. */
const moments = (of, list) => `<span class="pick" role="group" aria-label="Go to a moment of the ${of}" data-moments>${list.map(([name, moment]) => `<button type="button" data-moment="${moment}">${name}</button>`).join('')}</span>`;
const MOMENTS = {
  ascent: moments('launch', [['Liftoff', -10], ['Max Q', 52], ['Separation', 149], ['Orbit', 514]]),
  mechanisms: moments('flight', [['Seats', 'seats'], ['Nosecone', 'nosecone'], ['Soft capture', 'soft'], ['Hard capture', 'hard'], ['Failed switch', 'switch'], ['Splashdown', 'splashdown']]),
  propulsion: moments('propulsion', [['Burn', 'burn'], ['Stuck check valve', 'stuck'], ['Leaking tank', 'leak'], ['Escape', 'escape']]),
};

const EVIDENCE = 'docs/EVIDENCE.md';
/** Each part of a screen once, with what every photograph of it says: `[name, [photo, off, x, y], …]`. */
const spots = (name) => {
  const parts = new Map();
  for (const [, photo, part, off, there] of results.rows.filter(([screen]) => screen === name)) parts.set(part, [...(parts.get(part) ?? [part]), [photo, off, ...there]]);
  return [...parts.values()];
};
/** Data for a script, inside single quotes. */
const data = (value) => escape(JSON.stringify(value)).replaceAll("'", '&#39;');
const origins = Object.fromEntries([...section(read(EVIDENCE), 'The screens').matchAll(/^\| \[([\w-]+)\]\(\S+\) \| (.+) \| (.+) \| (.+) \|$/gm)].map(([, name, ...cells]) => [name, cells]));
/** What a screen was read from, how close it came, and what in it is a guess. */
const origin = (name) => {
  const [seen, taken, ours] = origins[name].map((cell) => render(cell, { link: linkFrom(EVIDENCE) }).html);
  const found = results?.screens.filter(({ screen }) => screen === name) ?? [];
  const parts = found.reduce((sum, one) => sum + one.parts, 0);
  const close = `<p>${parts} parts compared with the ${found.length > 1 ? 'photographs' : 'photograph'}, ${(found.reduce((sum, one) => sum + one.parts * one.mean, 0) / parts).toFixed(1)} px off on average and ${Math.max(...found.map(({ worst }) => worst))} px at worst. <a href="${base}/evidence/closeness/">How it was measured</a></p>`;
  const rows = [['Seen in', seen], ...(parts ? [['How close it is', close]] : []), ['Read from it', taken], ['Ours', ours]];
  return `<h2 id="where-it-comes-from">Where it comes from</h2><dl class="links strips">${rows.map(([label, html]) => `<div><dt>${label}</dt><dd>${html}</dd></div>`).join('')}</dl>`;
};
/** Turns the screen into the one of the photograph, with a ring on every part that was measured. */
const measured = (name) => (results?.rows.some(([screen]) => screen === name) ? `<span class="pick" role="group" aria-label="Show the screen" data-measured='${data(spots(name))}'><button type="button" aria-pressed="true">Live</button><button type="button" aria-pressed="false">Measured</button></span>` : '');
put('templates/introduction', {
  title: 'Templates', scripts: ['docs'],
  body: `<h1>Templates</h1><p class="lead">Thirteen finished spacecraft dashboards, all of them live.</p>${cards(screens.map((screen) => ({ href: `templates/${screen.name}`, title: screen.title, face: `<div class="face whole spx-dark" inert aria-hidden="true">${screen.whole ? LEADS : screen.html}</div>` })), 'faces screens')}`,
});
for (const screen of screens) {
  const source = screenPage(screen, { css: 'node_modules/spacex-unofficial-design-system/dist/spacex.css', js: 'node_modules/spacex-unofficial-design-system/dist/spacex.js', models: 'node_modules/spacex-unofficial-design-system/dist/models.js', start: true });
  put(`templates/${screen.name}`, {
    title: screen.title, description: `${SAID[screen.name]} A whole flight display in HTML, to copy and change.`, source: `examples/${screen.name}.html`, words: SAID[screen.name], picture: SHOTS[screen.name] && { file: SHOTS[screen.name], says: `${TITLES[`templates/${screen.name}`][0]}, rebuilt in ${NAME}` }, scripts: ['docs'],
    body: `<h1>${screen.title}</h1><p class="lead">${SAID[screen.name]}</p><div class="show framed spx-dark">${screen.html}${UNDER[screen.name] ?? ''}</div><p class="acts">${measured(screen.name)}${MOMENTS[screen.name] ?? ''}<a class="button first" href="${base}/examples/${screen.name}">Open it alone</a></p>${origin(screen.name)}<h2 id="start-from-it">Start from it</h2><p>With the package <a href="${base}/developing/introduction/">installed</a>, this writes the screen into a file of your own.</p>${code(`npx spacex-unofficial-design-system screen ${screen.name} > ${screen.name}.html`, 'sh')}<h2 id="its-code">Its code</h2><div class="long">${code(source, 'html')}</div>`,
  });
  write(`examples/${screen.name}.html`, screenPage(screen, { css: `${base}/dist/spacex.css`, js: `${base}/dist/spacex.js`, models: `${base}/dist/models.js` }));
}

// Vehicles
const CRAFT = 'docs/VEHICLES.md';
const drawing = render(['How sure each number is', 'The light', 'The cockpit', 'The docking port', 'The seat', 'If you know better'].map((name) => section(read(CRAFT), name, true)).join('\n\n'), { link: linkFrom(CRAFT) });
put('vehicles/introduction', {
  title: 'Vehicles', name: 'SpaceX vehicles in 3D', description: 'Dragon, Falcon 9, Super Heavy and Starship as 3D models for the web, side by side at one scale and drawn from published measurements.', heads: drawing.heads, source: CRAFT, markdown: CRAFT, scripts: ['vehicles'],
  body: `<h1>Vehicles</h1><p class="lead">Four vehicles at one scale.</p>${lineUp(base)}<!-- toc -->${pictured('vehicles/introduction', drawing.html)}`,
});
for (const vehicle of VEHICLES) {
  const { name, title, lead, height } = vehicle;
  const sizes = section(read(CRAFT), title);
  const page = render(`## Sizes\n\n${sizes}\n\n## Put it in a page\n\n\`\`\`js\nimport 'spacex-unofficial-design-system/models';\n\`\`\`\n\n[Vehicle models](components/model.md) has every attribute, and what shows without WebGL.`, { link: linkFrom(CRAFT) });
  put(`vehicles/${name}`, {
    title, name: `${title} 3D model for the web`, description: `${title} as a 3D model to turn in a page, ${height} m tall and drawn from published measurements. An open-source web component.`, heads: page.heads, source: CRAFT, markdown: CRAFT, scripts: ['vehicles'], picture: { file: `photos/vehicles/${name}-3d-model-white.webp`, says: `${title} in three dimensions` },
    body: `${hero(vehicle, { base, sizes })}<!-- toc -->${page.html}`,
  });
}
write(CRAFT, read(CRAFT));

// Tokens
put('tokens/introduction', { title: 'Tokens', description: 'Every color, size, space, line, shape and duration, with the photograph it was read from.', source: 'src/tokens/index.ts', markdown: 'docs/TOKENS.md', ...tokensIntroduction(meta.tokens, { base, cards, code }), scripts: ['docs'] });
for (const category of Object.keys(meta.tokens)) put(`tokens/${category}`, { source: { size: 'src/tokens/type.ts', font: 'src/tokens/type.ts', line: 'src/tokens/space.ts', shape: 'src/tokens/space.ts' }[category] ?? `src/tokens/${category}.ts`, markdown: 'docs/TOKENS.md', ...tokensPage(meta.tokens, category), scripts: ['docs'] });
write('docs/TOKENS.md', read('docs/TOKENS.md'));

// Evidence, with the readings drawn on a live screen under the table.
const overlay = () => {
  if (!results) return '';
  const names = [...new Set(results.screens.map(({ screen }) => screen))];
  // One word each, so all of them stand on one line.
  const short = (name) => `${name[0].toUpperCase()}${name.slice(1).replace('-', ' ')}`;
  return `<div class="readings" data-readings='${data(Object.fromEntries(names.map((name) => [name, spots(name)])))}'>
<div class="pick" role="group" aria-label="Screen">${names.map((name, i) => `<button type="button" data-screen="${name}" aria-pressed="${i === 0}">${short(name)}</button>`).join('')}</div>
<div class="plot framed spx-dark">${names.map((name, i) => `<div data-for="${name}" inert${i ? ' hidden' : ''}>${screens.find((screen) => screen.name === name).html}</div>`).join('')}<div class="spots"></div></div>
<p class="said" role="status"></p></div>`;
};
const RESULT = results ? `<p class="lead">${results.all.parts} parts sit ${results.all.mean} px from the photographs on average. The worst is ${results.all.worst} px off.</p>` : '';
fromFile('evidence/closeness', 'How close it is', EVIDENCE, { sections: ['How close it is'], lead: false, before: `${RESULT}${overlay()}`, scripts: ['docs'] });
fromFile('evidence/font', 'The SpaceX font', 'docs/FONT.md', fontPage);
// What was read for a screen stands on its own page, so here a screen is its picture and the photographs it was read from.
const readFrom = () => `<h2 id="the-screens">The screens</h2>${cards(screens.filter(({ name }) => origins[name]).map(({ name, title }) => ({ href: `templates/${name}`, title, words: origins[name][0].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'), face: thumbnail(name) })), 'faces shots')}`;
fromFile('evidence/photographs', 'The photographs', EVIDENCE, { sections: ['The frames', 'The screens', 'How a number was read'], lead: false, change: (html) => html.replace(/<h2 id="the-screens">[\s\S]*?(?=<h2 )/, readFrom) });
fromFile('evidence/color', 'Where the blue comes from', EVIDENCE, { sections: ['Where the blue comes from'] });
fromFile('evidence/geometry', 'Cameras and orbits', EVIDENCE, { sections: ['The Forward View is a camera', 'The globe, the map and the orbit', 'The vehicle screen'], lead: false });
fromFile('evidence/engineers', "What SpaceX's engineers said", EVIDENCE, { sections: ['What SpaceX has said', 'Where we used a standard'], lead: false });
fromFile('evidence/guesses', 'Guesses', EVIDENCE, { sections: ['What is a guess', 'Where we differ on purpose, and where we know we are off', 'What nobody has published'], lead: false });

// Resources
fromFile('must-know/accessibility', 'Accessibility', 'docs/ACCESSIBILITY.md');
fromFile('must-know/trademarks', 'License and trademarks', 'docs/TRADEMARKS.md', { lead: false });
fromFile('must-know/security', 'Security', 'SECURITY.md');
fromFile('help/questions', 'Questions', 'docs/QUESTIONS.md', { lead: false });
fromFile('help/support', 'Getting help', 'SUPPORT.md', { lead: false });
fromFile('help/contributing', 'Contributing', 'CONTRIBUTING.md');

const questions = read('docs/QUESTIONS.md').split(/^## /m).slice(1).map((part) => ({ title: part.split('\n')[0], html: render(part.split('\n').slice(1).join('\n'), { link: linkFrom('docs/QUESTIONS.md') }).html }));
/** The screens of the cockpit, in a file that the home page asks for once somebody gets near it. */
const inCabin = JSON.stringify(Object.fromEntries(screens.filter(({ name }) => !['map', 'console'].includes(name)).map(({ name, html }) => [name, bare(html)])));
const cabin = `assets/screens-${createHash('sha256').update(inCabin).digest('hex').slice(0, 8)}.json`;
write(cabin, inCabin);
const person = { '@type': 'Person', name: MAKER.name, url: MAKER.at };
put('', {
  title: NAME, description: `An open-source, unofficial SpaceX design system: ${meta.elements.length} web components that rebuild Crew Dragon's flight displays from photographs, with tokens and docs for agents.`, scripts: ['home'], tags: ['spx-globe'],
  data: [
    { '@type': 'WebSite', name: NAME, alternateName: ['SpaceX Design System', 'Crew Dragon UI'], url: `${site}${base}/`, author: person },
    { '@type': 'SoftwareSourceCode', name: 'spacex-unofficial-design-system', description: read('package.json').match(/"description": "([^"]+)"/)[1], codeRepository: REPO, programmingLanguage: 'TypeScript', license: 'https://www.apache.org/licenses/LICENSE-2.0', version: meta.version, author: person },
  ],
  body: home({ base, meta, results, screens, questions, cabin: `${base}/${cabin}` }),
});
drawn.push(draw({ title: 'No page here', path: '404', index: false, description: 'No page here.', body: `<h1>No page here</h1><p class="lead">The address leads nowhere.</p><p class="acts"><a class="button first" href="${base}/components/introduction/">See the components</a></p>` }).then((html) => write('404.html', html)));
await Promise.all(drawn);

write('search.json', JSON.stringify(found));
write('llms.txt', llms({ version: meta.version, pageList: meta.pages, elements: meta.elements }, `${site}${base}/docs/`));
write('icon.svg', read('assets/spacex-x.svg'));
write('.nojekyll', '');
write(`${KEY}.txt`, KEY);
const pages = ['', ...map.flatMap(({ groups }) => groups.flatMap(({ pages: list }) => list.map(([page]) => `${page}/`)))];
/** The pictures a search for images can find. The displays on the pages are live elements, which it doesn't draw. */
const PICTURES = { '': ['photos/crew-dragon-resilience.webp'], ...Object.fromEntries(Object.keys(SHOTS).map((name) => [`templates/${name}/`, [SHOTS[name]]])), ...Object.fromEntries(VEHICLES.map(({ name }) => [`vehicles/${name}/`, [`photos/vehicles/${name}-3d-model-white.webp`]])) };
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.map((page) => `<url><loc>${site}${base}/${page}</loc>${(PICTURES[page] ?? []).map((file) => `<image:image><image:loc>${site}${base}/${file}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}${base}/sitemap.xml\n`);
cpSync(`${root}assets/social.png`, `${out}social.png`);
cpSync(`${root}site/photos`, `${out}photos`, { recursive: true });
// D-DIN keeps the names and the bytes its makers gave it. Its version is in the folder, so a browser can keep it for good like the rest in here.
cpSync(`${root}site/fonts`, `${out}assets`, { recursive: true });
for (const [name, to] of Object.entries(SHOTS)) cpSync(`${root}docs/images/${name}.webp`, `${out}${to}`);
// A screen that is opened alone loads the package the way anybody's page would.
for (const file of ['spacex.css', 'spacex.js', 'models.js', 'models', 'earth.webp', 'earth-fine.webp', 'fonts']) cpSync(`${root}dist/${file}`, `${out}dist/${file}`, { recursive: true });

// A name or a description fails the build when a list of search results can't use it: when it is missing, too long or the same on two pages.
const unlisted = [
  ...Object.keys(TITLES).filter((path) => !listed.has(path)).map((path) => `${path} has a name and no page`),
  ...[...listed].flatMap(([path, page]) => ['name', 'description'].flatMap((part) => [
    !page[part] && `${path} has no ${part}`,
    page[part]?.length > { name: 52, description: 160 }[part] && `${path} has a ${part} of ${page[part].length} characters`,
    [...listed].some(([other, { [part]: words }]) => other !== path && words === page[part]) && `${path} shares its ${part}`,
  ])).filter(Boolean),
];
if (unlisted.length) throw new Error(unlisted.join('\n'));

// A link that leads nowhere fails the build: to a page, to a file, or to a heading on a page.
const html = readdirSync(out, { recursive: true }).filter((file) => file.endsWith('.html'));
const ids = Object.fromEntries(html.map((file) => [file, new Set([...read(`site/out/${file}`).matchAll(/ id="([^"]+)"/g)].map((match) => match[1]))]));
const dead = html.flatMap((file) =>
  [...new Set([...read(`site/out/${file}`).replace(/<template[\s\S]*?<\/template>|<script[\s\S]*?<\/script>/g, '').matchAll(/ (?:href|src)="([^"]*)"/g)].map((match) => match[1]))].filter((href) => {
    if (/^(https?|mailto|data):/.test(href)) return false;
    const [path, hash] = href.split('#');
    if (path && !path.startsWith(`${base}/`)) return true;
    const to = path ? path.slice(base.length + 1) : file;
    const found = [to, `${to}index.html`, `${to}.html`].find((name) => name && existsSync(`${out}${name}`) && !name.endsWith('/'));
    return !found || Boolean(hash && !ids[found]?.has(decodeURIComponent(hash)));
  }).map((href) => `${file} → ${href}`),
);
if (dead.length) throw new Error(`${dead.length} links lead nowhere:\n${dead.slice(0, 40).join('\n')}`);
console.log(`site/out is ready: ${html.length} pages`);
