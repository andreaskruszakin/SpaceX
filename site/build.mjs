// Writes the documentation site to site/out: plain files, no framework. Run `pnpm build` first, the site reads dist/.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { api } from '../dist/cli/docs.js';
import { tools as toolList } from '../dist/cli/mcp.js';
import { HARDWARE } from '../scripts/css.mjs';
import { examples, page as screenPage } from '../scripts/examples.mjs';
import { llms } from '../scripts/meta.mjs';
import { GROUPS, readPatterns } from '../scripts/pages.mjs';
import { home, installLine } from './src/home.mjs';
import { siteMap, TABS } from './src/map.mjs';
import { names } from './src/names.mjs';
import { code, escape, playground, render, section, slug } from './src/render.mjs';
import { NAME, REPO, shell } from './src/shell.mjs';
import { tokensIntroduction, tokensPage } from './src/tokens.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}site/out/`;
/** Where the site is served from, such as /spacex-unofficial-design-system on GitHub Pages. */
const base = (process.env.SITE_BASE ?? '').replace(/\/$/, '');
const read = (file) => readFileSync(`${root}${file}`, 'utf8');
const meta = JSON.parse(read('dist/meta.json'));
const results = existsSync(`${root}fidelity/results.json`) ? JSON.parse(read('fidelity/results.json')) : undefined;
const ORDER = ['orbit', 'forward-view', 'procedure', 'vehicle', 'map', 'audio', 'cabin', 'console'];
const screens = ORDER.map((name) => examples().find((screen) => screen.name === name));
const patterns = readPatterns();
const map = siteMap({ meta, patterns, screens, tokens: meta.tokens });
const versions = [...read('docs/CHANGELOG.md').matchAll(/^## (\d\S+)/gm)].map((match) => match[1]);

rmSync(out, { recursive: true, force: true });
const write = (file, text) => {
  mkdirSync(dirname(`${out}${file}`), { recursive: true });
  writeFileSync(`${out}${file}`, text);
};
const draw = shell({ base, version: meta.version, versions, map, ground: meta.tokens.color.bar });
const found = [];
const text = (html) => html.replace(/<(style|script|template)[\s\S]*?<\/\1>/g, ' ').replace(/<button[\s\S]*?<\/button>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/** How tall each live example will be, for the page to hold until it has drawn. */
const heights = JSON.parse(read('site/heights.json'));
const held = (path, body) => {
  let i = 0;
  return body.replace(/ data-stage>/g, (found) => {
    const [phone, desk] = heights[path]?.[i++] ?? [];
    return phone ? ` data-stage style="--tall:${phone}px;--tall-desk:${desk}px">` : found;
  });
};
/** What each page is called. A link that shows the name of its Markdown file on GitHub shows this here. */
const titles = new Map(map.flatMap(({ sections }) => sections).flatMap(({ key, name, pages }) => pages.map(([page, title]) => [`${base}/${key}/${page}/`, page === 'introduction' ? name : title])));
const named = (html) => html.replace(/<a href="([^"#]+)([^"]*)">[\w/]+\.md<\/a>/g, (link, page, hash) => (titles.has(page) ? `<a href="${page}${hash}">${titles.get(page)}</a>` : link));
/** One page, and its line in the list that the search reads. */
const put = (path, { words, ...page }) => {
  page.body = named(page.body);
  write(`${path ? `${path}/` : ''}index.html`, draw({ path, ...page, body: held(path, page.body) }));
  const [key, , tab] = page.at ?? [];
  const category = map.flatMap((group) => group.sections).find((item) => item.key === key)?.name;
  if (category) found.push({ u: `${path}/`, t: page.title.split(':')[0], c: category, s: tab === undefined ? '' : TABS.find(([slug]) => slug === tab)[1], h: (page.heads ?? []).map((head) => [head.id, text(head.words)]), x: (words ?? text(page.body.replace(/<h1[\s\S]*?<\/h1>/, '').replace(/<div class="play[\s\S]*?<!-- \/play -->/g, ' '))).slice(0, 1600) });
};

/** Where the headings of our long files ended up, since a file on GitHub is several pages here. */
const PARTS = {
  'docs/START.md': { '': 'developing/introduction', install: 'developing/introduction', 'in-a-page': 'developing/html', 'with-a-bundler': 'developing/bundler', react: 'developing/react', vue: 'developing/vue', tailwind: 'developing/tailwind', 'with-an-agent': 'agents/introduction' },
  'docs/EVIDENCE.md': { '': 'evidence/closeness', 'how-close-it-is': 'evidence/closeness', 'the-frames': 'evidence/photographs', 'how-a-number-was-read': 'evidence/photographs', 'the-forward-view-is-a-camera': 'evidence/geometry', 'the-globe-the-map-and-the-orbit': 'evidence/geometry', 'the-vehicle-screen': 'evidence/geometry', 'what-spacex-has-said': 'evidence/engineers', 'where-we-used-a-standard': 'evidence/engineers', 'what-is-a-guess': 'evidence/guesses' },
  'docs/TOKENS.md': { '': 'tokens/introduction', ...Object.fromEntries(Object.keys(meta.tokens).map((key) => [key, `tokens/${key}`])) },
};
const FILES = {
  'README.md': '', 'docs/DESIGN.md': 'designing/introduction', 'docs/CHANGELOG.md': 'news/changelog', 'docs/QUESTIONS.md': 'help/questions', 'docs/ACCESSIBILITY.md': 'must-know/accessibility', 'docs/TRADEMARKS.md': 'must-know/trademarks',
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
const describe = (markdown) => text(render(markdown.split('\n\n').find((part) => /^(?!```)[A-Z`*]/.test(part)) ?? '').html).slice(0, 155);

/** A Markdown file, or some of its sections, as one page. */
const fromFile = (path, at, title, file, { sections, live = false, change = (html) => html, before = '', after = '', markdown = file.startsWith('docs/') ? file : undefined, lead = true } = {}) => {
  const whole = read(file).replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^# .*\n+/, '');
  const source = (sections ? sections.map((name) => section(whole, name, sections.length > 1)).join('\n\n') : whole).trim();
  // The first paragraph is the lead, when the page opens with one.
  const [first, ...rest] = source.split('\n\n');
  const prose = (part) => /^(?!```)[A-Z`*"]/.test(part ?? '');
  const opens = lead && prose(first);
  // A second one belongs to it, when the list of what is on the page would come between the two.
  const leads = opens ? [first, ...(prose(rest[0]) && /^## /.test(rest[1] ?? '') ? rest.splice(0, 1) : [])].join('\n\n') : '';
  const { html, heads } = render((opens ? rest : [first, ...rest]).join('\n\n'), { live, link: linkFrom(file) });
  put(path, { at, title, description: describe(source), heads, source: file, markdown, body: `<h1>${title}</h1>${opens ? `<div class="lead">${render(leads, { link: linkFrom(file) }).html}</div>` : ''}<!-- toc -->${before}${change(html)}${after}` });
  if (markdown) write(markdown, read(markdown));
};
const cards = (items, kind = '') => `<ul class="cards ${kind}">${items.map(({ href, title, words = '', face = '' }) => `<li>${face}<a href="${base}/${href}/"><b>${title}</b><span>${words}</span></a></li>`).join('')}</ul>`;
const firstSentence = (words) => escape(words.split(/(?<=\.) /)[0]);

// News
fromFile('news/changelog', ['news', 'changelog'], 'Changelog', 'docs/CHANGELOG.md');
fromFile('news/limits', ['news', 'limits'], "What it doesn't do", 'README.md', { sections: ["What it doesn't do"], lead: false });

// Designing
const TOPICS = { color: 'Color', type: 'Type', layout: 'Layout', commands: 'Commands', words: 'Words' };
fromFile('designing/introduction', ['designing', 'introduction'], 'Design rules', 'docs/DESIGN.md');
for (const [topic, title] of Object.entries(TOPICS)) fromFile(`designing/${topic}`, ['designing', topic], title, `docs/design/${topic}.md`);

// Developing
const START = 'docs/START.md';
fromFile('developing/introduction', ['developing', 'introduction'], 'Get started', START, {
  sections: ['Install'],
  lead: false,
  after: `<h2 id="pick-yours">Pick yours</h2>${cards([
    { href: 'developing/html', title: 'HTML', words: 'Two tags in a page, no build step' },
    { href: 'developing/bundler', title: 'Bundler', words: 'All of it, or only the elements you use' },
    { href: 'developing/react', title: 'React', words: 'Types for every element, no wrappers' },
    { href: 'developing/vue', title: 'Vue', words: 'One line of settings' },
    { href: 'developing/tailwind', title: 'Tailwind CSS', words: 'The tokens as a theme' },
    { href: 'agents/introduction', title: 'An agent', words: 'Seven tools, one of which checks its work' },
  ])}`,
});
for (const [slug, title, name] of [['html', 'HTML', 'In a page'], ['bundler', 'Bundler', 'With a bundler'], ['react', 'React', 'React'], ['vue', 'Vue', 'Vue'], ['tailwind', 'Tailwind CSS', 'Tailwind']]) fromFile(`developing/${slug}`, ['developing', slug], title, START, { sections: [name] });
fromFile('developing/speed', ['developing', 'speed'], 'Loading speed', 'README.md', { sections: ['How fast it loads'], lead: false, change: (html) => html.replace(/<p><img[^>]*><\/p>/, '') });

// Agents
fromFile('agents/introduction', ['agents', 'introduction'], 'For agents', START, { sections: ['With an agent'], lead: false, before: '<p class="lead">One command tells the agents in a project how the system works. They look an element up before they write it, start from a finished screen, and check what they wrote.</p>', change: (html) => html.replace('</p>', `</p>${code(installLine(meta.version), 'sh')}<p>Then:</p>`) });
const tools = toolList(meta).map(({ name, description }) => `| \`${name}\` | ${description} |`).join('\n');
const toolPage = render(`## The tools\n\n| Tool | What it answers |\n| --- | --- |\n${tools}\n\n## Without MCP\n\nThe same answers come from the command, so an agent that can only run a shell loses nothing.\n\n\`\`\`sh\nnpx spacex-unofficial-design-system rules color\nnpx spacex-unofficial-design-system component spx-button\nnpx spacex-unofficial-design-system pattern alerts\nnpx spacex-unofficial-design-system screen orbit\nnpx spacex-unofficial-design-system check src\n\`\`\``);
put('agents/tools', { at: ['agents', 'tools'], title: 'Tools', description: `The tools an agent gets over the Model Context Protocol: ${toolList(meta).map(({ name }) => name).join(', ')}.`, heads: toolPage.heads, source: 'src/cli/mcp.ts', body: `<h1>Tools</h1><p class="lead">\`npx spacex-unofficial-design-system init\` adds them to a project over <a href="https://modelcontextprotocol.io">MCP</a>. The checker matters most, because a made-up attribute on a web component fails without a message.</p><!-- toc -->${toolPage.html}`.replace(/`([^`]+)`/, '<code class="short">$1</code>') });
put('agents/markdown', {
  at: ['agents', 'markdown'], title: 'Markdown', description: 'Every component and pattern as a plain Markdown file, and one file that lists them.', heads: [{ id: 'start-here', words: 'Start here' }, { id: 'every-component', words: 'Every component' }, { id: 'every-pattern', words: 'Every pattern' }],
  body: `<h1>Markdown</h1><p class="lead">Every component and every pattern is a Markdown file as well. Point an agent at one of these when it can't run a command.</p><!-- toc --><h2 id="start-here">Start here</h2><ul><li><a href="${base}/llms.txt">llms.txt</a> has the rules that always hold and a line on every element</li><li><a href="${base}/docs/DESIGN.md">DESIGN.md</a> says which element to pick</li><li><a href="${base}/docs/TOKENS.md">TOKENS.md</a> lists every value with its source</li></ul><h2 id="every-component">Every component</h2><ul class="files">${meta.pages.map((page) => `<li><a href="${base}/docs/components/${page.slug}.md">${page.slug}.md</a></li>`).join('')}</ul><h2 id="every-pattern">Every pattern</h2><ul class="files">${patterns.map(({ slug }) => `<li><a href="${base}/docs/patterns/${slug}.md">${slug}.md</a></li>`).join('')}</ul>`,
});

// Components: the Markdown file of each is five pages here, and the API comes from the source.
/** One element to set up. An example that shows several of a kind keeps the first, and the examples page has them all. */
const alone = (html) => {
  const parts = html.split(/\n(?=<)(?!<\/)/);
  const kind = (part) => part.match(/^<[\w-]+/)?.[0];
  return parts.every((part) => kind(part) === kind(parts[0])) ? parts[0] : html;
};
const WIDE = /<spx-(display|bar|strip|seats|forward-view|globe|dialog|column)\b/;
for (const page of meta.pages) {
  const file = `docs/components/${page.slug}.md`;
  const link = linkFrom(file);
  const part = (name) => section(page.body, name).trim();
  const parts = page.elements.map((tag) => ({ tag, attributes: meta.elements.find((item) => item.tag === tag).attributes.filter((item) => !item.managed && item.type !== 'json') }));
  const first = page.examples.find((example) => example.kind === 'example');
  const related = page.related.map((name) => meta.pages.find((item) => item.slug === name)).filter(Boolean);
  const from = render(`## Where it comes from\n\n${part('Where it comes from')}`, { link });
  const tab = (slug, words, description, { html, heads }, extra = {}) =>
    put(`components/${page.slug}${slug ? `/${slug}` : ''}`, { at: ['components', page.slug, slug], title: slug ? `${page.title}: ${words}` : page.title, description, heads, source: file, markdown: file, body: `<h1>${page.title}</h1>${slug ? '<!-- toc -->' : ''}${html}`, ...extra });

  tab('', '', text(render(page.summary).html), {
    heads: [],
    html: `<div class="lead">${render(page.summary, { link }).html}</div>
<div class="config" data-config='${escape(JSON.stringify(parts)).replaceAll("'", '&#39;')}'>${playground(alone(first.html), WIDE.test(first.html), true)}</div>${from.html}`,
  }, { settings: true });
  tab('examples', 'Examples', `Live examples of ${page.elements.join(', ')} with code for HTML, React and Vue.`, render(part('Examples').replace(/^###/gm, '##'), { live: true, link }));
  const usage = render([`## Use it for\n\n${part('Use it for')}`, `## Use something else when\n\n${part('Use something else when')}`, `## Right and wrong\n\n${part('Right and wrong')}`].join('\n\n'), { live: true, link });
  tab('usage', 'Usage', `When to use ${page.elements[0]}, when to use something else, and one right and one wrong example.`, {
    heads: [...usage.heads, ...(related.length ? [{ id: 'related', words: 'Related components' }] : [])],
    html: `${usage.html}${related.length ? `<h2 id="related">Related components</h2>${cards(related.map((item) => ({ href: `components/${item.slug}`, title: item.title, words: firstSentence(item.summary) })))}` : ''}`,
  });
  const count = page.examples.filter((example) => example.kind !== 'wrong').length;
  tab('accessibility', 'Accessibility', `The role, the name and the keys of ${page.elements.join(', ')}, and how they are tested.`, render(`## Role, name and focus\n\n${part('Accessibility').replace(/^###/gm, '##')}\n\n## Tests\n\n| What | How |\n| --- | --- |\n| Roles, names and contrast | axe-core on ${count === 1 ? 'the example' : `each of the ${count} examples`} of this component, in Chromium, Firefox and WebKit |\n| Target size | Everything that can be pressed measures 60 display px or more |\n| Long words | Each example filled with a very long name, one unbroken word and right-to-left text |\n\n[How the whole package is tested](../ACCESSIBILITY.md), and what nobody has checked yet.`, { link }));
  tab('api', 'API', `Attributes, slots, events and CSS variables of ${page.elements.join(', ')}.`, render(page.elements.map((tag) => api(meta.elements.find((element) => element.tag === tag)).replace(/^### /, '## ').replace(/^\*\*(.+)\*\*$/gm, '### $1')).join('\n'), { link, wide: 'props' }));
  write(file, `# ${page.title}\n\n${page.body}\n\n## API\n\n${page.elements.map((tag) => api(meta.elements.find((element) => element.tag === tag))).join('\n')}`);
}
/** The first example of a page, without ids or names, since the same page holds many of them. */
const FACES = { icon: 5, chip: 1, level: 3, status: 1, clock: 1, button: 1 };
const face = (page) => {
  if (page.slug === 'display') return screens.find((screen) => screen.name === 'vehicle').html;
  const { html } = page.examples.find((example) => example.kind === 'example');
  return html.replace(/ id="[^"]*"/g, '').split(/\n(?=<)(?!<\/)/).slice(0, FACES[page.slug] ?? 1).join('');
};
const small = (html) => `<div class="face small spx spx-dark" inert aria-hidden="true"><div>${html}</div></div>`;
put('components/introduction', {
  at: ['components', 'introduction'], title: 'Components', description: `${meta.elements.length} web components in ${GROUPS.length} groups, from gauges and clocks to a globe and a panel of physical keys.`,
  heads: GROUPS.map((group) => ({ id: slug(group), words: group })),
  body: `<h1>Components</h1><p class="lead">${meta.elements.length} elements on ${meta.pages.length} pages. Each page has a live element to change, code for HTML, React and Vue, and the photograph it comes from.</p><!-- toc -->${GROUPS.map((group) => `<h2 id="${slug(group)}">${group}</h2>${cards(meta.pages.filter((page) => page.group === group).map((page) => ({ href: `components/${page.slug}`, title: page.title, words: firstSentence(page.summary), face: small(face(page)) })), 'faces')}`).join('')}`,
});

// Patterns
put('patterns/introduction', {
  at: ['patterns', 'introduction'], title: 'Patterns', description: 'How the elements work together: commands, alerts, procedures, telemetry, time and navigation, and what space changes about all of it.',
  body: `<h1>Patterns</h1><p class="lead">What several elements do together. Start here when you know the job and not yet the element.</p>${cards(patterns.map((item) => ({ href: `patterns/${item.slug}`, title: item.title, words: firstSentence(item.summary) })))}`,
});
/** NASA's reading test, drawn at its real size: 0.7 g at 12 Hz is 1.2 mm each way. The same two values in the two sizes of the test and in ours. */
const values = [['Cabin pressure', '14.70', 'psia'], ['Loop A flow', '63.8', 'kg/h']];
const print = (size) => `<dl style="font-size:${size}pt">${values.map(([label, value, unit]) => `<div><dt>${label}</dt><dd>${value} ${unit}</dd></div>`).join('')}</dl>`;
const SHAKE = `<figure class="shake framed spx-dark"><div class="stage"><div class="shaken">
<div><p>10 point</p>${print(10)}</div><div><p>14 point</p>${print(14)}</div><div class="spx"><p>40 px</p>${values.map(([label, value, unit]) => `<spx-readout label="${label}" value="${value}" unit="${unit}"></spx-readout>`).join('')}</div>
</div></div><figcaption><button class="button" type="button" aria-pressed="false" data-shake>Shake the screen</button><span>12 Hz at 0.7 g is 1.2 mm each way. Here the words move. In the test the person did.</span></figcaption></figure>`;
const FIGURES = { space: (html) => html.replace('<h2 id="what-changes-in-the-job">', `${SHAKE}$&`) };
for (const pattern of patterns) {
  const file = `docs/patterns/${pattern.slug}.md`;
  const uses = pattern.elements.map((tag) => meta.elements.find((element) => element.tag === tag)).filter((element, i, all) => all.findIndex((other) => other.page === element.page) === i);
  fromFile(`patterns/${pattern.slug}`, ['patterns', pattern.slug], pattern.title, file, { live: true, change: FIGURES[pattern.slug], after: `<h2 id="elements-in-it">Elements in it</h2>${cards(uses.map((element) => { const page = meta.pages.find((item) => item.slug === element.page); return { href: `components/${page.slug}`, title: page.title, words: firstSentence(page.summary) }; }))}` });
}

// Templates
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
const ANSWER = '<div class="answer"><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel" action="cancel"></spx-key><spx-key label="Execute" icon="execute" action="execute"></spx-key></spx-keys></div>';
put('templates/introduction', {
  at: ['templates', 'introduction'], title: 'Templates', description: 'Eight finished flight displays to start from.',
  body: `<h1>Templates</h1><p class="lead">Eight finished screens. Each one works on its page, opens alone, and prints as a file you can change.</p>${cards(screens.map((screen) => ({ href: `templates/${screen.name}`, title: screen.title, words: SAID[screen.name], face: `<div class="face whole spx-dark" inert aria-hidden="true">${screen.html}</div>` })), 'faces screens')}`,
});
for (const screen of screens) {
  const source = screenPage(screen, { css: 'node_modules/spacex-unofficial-design-system/dist/spacex.css', js: 'node_modules/spacex-unofficial-design-system/dist/spacex.js' });
  put(`templates/${screen.name}`, {
    at: ['templates', screen.name], title: screen.title, description: `${SAID[screen.name]} A whole flight display in HTML, to copy and change.`, source: `examples/${screen.name}.html`, words: SAID[screen.name],
    body: `<h1>${screen.title}</h1><p class="lead">${SAID[screen.name]}</p><div class="show framed spx-dark"${screen.name === 'console' ? ' data-wide' : ''}>${screen.html}${['forward-view', 'procedure'].includes(screen.name) ? ANSWER : ''}</div><p class="acts"><a class="button first" href="${base}/examples/${screen.name}">Open it alone</a></p><h2 id="start-from-it">Start from it</h2><p>With the package <a href="${base}/developing/introduction/">installed</a>, this writes the screen into a file of your own.</p>${code(`npx spacex-unofficial-design-system screen ${screen.name} > ${screen.name}.html`, 'sh')}<h2 id="its-code">Its code</h2><div class="long">${code(source, 'html')}</div>`,
  });
  write(`examples/${screen.name}.html`, screenPage(screen, { css: `${base}/dist/spacex.css`, js: `${base}/dist/spacex.js` }));
}

// Tokens
put('tokens/introduction', { at: ['tokens', 'introduction'], title: 'Tokens', description: 'Every color, size, space, line, shape and duration, with the photograph it was read from.', source: 'src/tokens/index.ts', markdown: 'docs/TOKENS.md', ...tokensIntroduction(meta.tokens, { base, cards, code }) });
for (const category of Object.keys(meta.tokens)) put(`tokens/${category}`, { at: ['tokens', category], source: { size: 'src/tokens/type.ts', font: 'src/tokens/type.ts', line: 'src/tokens/space.ts', shape: 'src/tokens/space.ts' }[category] ?? `src/tokens/${category}.ts`, markdown: 'docs/TOKENS.md', ...tokensPage(meta.tokens, category) });
write('docs/TOKENS.md', read('docs/TOKENS.md'));

// Evidence, with the readings drawn on a live screen under the table.
const overlay = () => {
  if (!results) return '';
  const names = [...new Set(results.screens.map(({ screen }) => screen))];
  /** Each part once, with what every photograph of it says: `[name, [photo, off, x, y], …]`. */
  const spots = Object.fromEntries(
    names.map((name) => {
      const parts = new Map();
      for (const [, photo, part, off, there] of results.rows.filter(([screen]) => screen === name)) parts.set(part, [...(parts.get(part) ?? [part]), [photo, off, ...there]]);
      return [name, [...parts.values()]];
    }),
  );
  // One word each, so all seven stand on one line.
  const short = (name) => `${name[0].toUpperCase()}${name.slice(1).replace('-', ' ')}`;
  return `<div class="readings" data-readings='${escape(JSON.stringify(spots)).replaceAll("'", '&#39;')}'>
<div class="pick" role="group" aria-label="Screen">${names.map((name, i) => `<button type="button" data-screen="${name}" aria-pressed="${i === 0}">${short(name)}</button>`).join('')}</div>
<div class="plot framed spx-dark">${names.map((name, i) => `<div data-for="${name}"${i ? ' hidden' : ''}>${screens.find((screen) => screen.name === name).html}</div>`).join('')}<div class="spots"></div></div>
<p class="said" role="status"></p></div>`;
};
const EVIDENCE = 'docs/EVIDENCE.md';
const RESULT = results ? `<p class="lead">${results.all.parts} words, glyphs and edges on seven screens sit ${results.all.mean} px from the photographs on average, on a display 1920 px wide. The worst is ${results.all.worst} px off. Each ring below is one of them.</p>` : '';
fromFile('evidence/closeness', ['evidence', 'closeness'], 'How close it is', EVIDENCE, { sections: ['How close it is'], lead: false, before: `${RESULT}${overlay()}` });
fromFile('evidence/photographs', ['evidence', 'photographs'], 'The photographs', EVIDENCE, { sections: ['The frames', 'How a number was read'], lead: false });
fromFile('evidence/geometry', ['evidence', 'geometry'], 'Cameras and orbits', EVIDENCE, { sections: ['The Forward View is a camera', 'The globe, the map and the orbit', 'The vehicle screen'], lead: false });
fromFile('evidence/engineers', ['evidence', 'engineers'], "What SpaceX's engineers said", EVIDENCE, { sections: ['What SpaceX has said', 'Where we used a standard'], lead: false });
fromFile('evidence/guesses', ['evidence', 'guesses'], 'What is a guess', EVIDENCE, { sections: ['What is a guess', 'Where we differ on purpose, and where we know we are off', 'What nobody has published'], lead: false });

// Resources
fromFile('must-know/accessibility', ['must-know', 'accessibility'], 'Accessibility', 'docs/ACCESSIBILITY.md');
fromFile('must-know/trademarks', ['must-know', 'trademarks'], 'License and trademarks', 'docs/TRADEMARKS.md', { lead: false });
fromFile('must-know/security', ['must-know', 'security'], 'Security', 'SECURITY.md');
fromFile('help/questions', ['help', 'questions'], 'Questions', 'docs/QUESTIONS.md', { lead: false });
fromFile('help/support', ['help', 'support'], 'Getting help', 'SUPPORT.md', { lead: false });
fromFile('help/contributing', ['help', 'contributing'], 'Contributing', 'CONTRIBUTING.md');

// Porsche's site opens a section on its first page, and so does this one.
for (const { key, pages } of map.flatMap((group) => group.sections)) {
  const to = `${base}/${key}/${pages[0][0]}/`;
  write(`${key}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>${NAME}</title><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"><p><a href="${to}">Go to the page</a></p></html>\n`);
}

const questions = read('docs/QUESTIONS.md').split(/^## /m).slice(1).map((part) => ({ title: part.split('\n')[0], html: render(part.split('\n').slice(1).join('\n'), { link: linkFrom('docs/QUESTIONS.md') }).html }));
put('', { home: true, title: NAME, description: `An unofficial, open-source design system that follows the flight displays of SpaceX's Crew Dragon. ${meta.elements.length} web components, tokens and docs for people and agents.`, body: home({ base, meta, results, screens, questions }) });
write('404.html', draw({ title: 'No page here', path: '', description: 'No page here.', body: `<h1>No page here</h1><p class="lead">The address leads nowhere. The components are the most likely place.</p><p class="acts"><a class="button first" href="${base}/components/introduction/">See the components</a></p>` }));

write('search.json', JSON.stringify(found));
write('llms.txt', llms({ version: meta.version, pageList: meta.pages, elements: meta.elements }, `${base}/docs/`));
write('icon.svg', read('assets/spacex-x.svg'));
write('.nojekyll', '');
if (process.env.SITE_URL) {
  const pages = readdirSync(out, { recursive: true }).filter((file) => file.endsWith('index.html') && !read(`site/out/${file}`).includes('http-equiv="refresh"')).map((file) => file.replace(/index\.html$/, '')).sort();
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `<url><loc>${process.env.SITE_URL}${base}/${page}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${process.env.SITE_URL}${base}/sitemap.xml\n`);
}
if (existsSync(`${root}assets/social.png`)) cpSync(`${root}assets/social.png`, `${out}social.png`);
/** The displays on a page are dark until somebody asks for white in the settings. One attribute on the page does it, with the values of the
 *  tokens the other way round, so nothing flashes and no element changes its class. */
const [darkColors, whiteColors] = [/\n:root,\n[^{]+\{([^}]+)\}/, /\n\.spx-white \{([^}]+)\}/].map((block) => read('dist/tokens.css').match(block)[1]);
write('site.css', `${read('site/src/site.css')}
html[data-mode='white'] .spx-dark {${whiteColors}}
html[data-mode='white'] .spx-dark :is(${HARDWARE.join(', ')}) {${darkColors}}
`);
cpSync(`${root}site/photos`, `${out}photos`, { recursive: true });
for (const file of ['spacex.css', 'spacex.js', 'earth.webp', 'fonts']) cpSync(`${root}dist/${file}`, `${out}dist/${file}`, { recursive: true });
await build({ entryPoints: [`${root}site/src/site.js`], outfile: `${out}site.js`, bundle: true, minify: true, format: 'esm', target: 'es2022', logLevel: 'warning', define: { NAMES: JSON.stringify(names(meta.elements)) } });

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
