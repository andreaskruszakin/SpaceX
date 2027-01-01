// Reads the source once and writes everything that describes it: the custom elements manifest, meta.json for the agent
// tools and the site, React types, and llms.txt.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { create, ts } from '@custom-elements-manifest/analyzer/index.js';
import { litPlugin } from '@custom-elements-manifest/analyzer/src/features/framework-plugins/lit/lit.js';
import { designMd } from './design.mjs';
import { examples, page } from './examples.mjs';
import { GROUPS, pages, readPatterns } from './pages.mjs';

const clean = (text) => text?.replace(/^'(.*)'$/, '$1');

/** Closed sets, by the name a property gives as its type: `'a' | 'b'` in place, or an exported `as const` array. */
const sets = (sources, icons) => {
  const found = { IconName: icons };
  for (const { text } of sources) {
    for (const [, name, items] of text.matchAll(/const (\w+) = \[([^\]]*)\] as const/g)) found[`(typeof ${name})[number]`] = [...items.matchAll(/'([^']*)'/g)].map((m) => m[1]);
    // Flat objects of strings, such as the glyph for each state of a phase.
    for (const [, name, items] of text.matchAll(/const (\w+) = \{([^{}]*)\} as const/g)) found[`keyof typeof ${name}`] = [...items.matchAll(/(?:^|,)\s*'?([\w-]+)'?:/g)].map((m) => m[1]);
  }
  for (const { text } of sources) {
    for (const [, name, type] of text.matchAll(/type (\w+) = ([^;]+);/g)) {
      const values = found[type.trim()] ?? [...type.matchAll(/'([^']*)'/g)].map((m) => m[1]);
      if (values.length && !(name in found)) found[name] = values;
    }
  }
  return found;
};

const attribute = (raw, known) => {
  const type = raw.type.text.replace(/\s*\|\s*undefined$/, '');
  const literal = [...type.matchAll(/'([^']*)'/g)].map((m) => m[1]);
  const values = known[type] ?? (literal.length ? literal : undefined);
  const kind = values ? 'enum' : ['string', 'number', 'boolean'].includes(type) ? type : 'json';
  const fallback = raw.default === 'undefined' ? undefined : clean(raw.default);
  return {
    name: raw.name,
    ...(raw.fieldName !== raw.name && { property: raw.fieldName }),
    type: kind,
    ...(kind === 'json' && { shape: type }),
    ...(values && { values }),
    ...(fallback !== undefined && fallback !== '' && kind !== 'boolean' && { default: fallback }),
    // The element writes these itself, so nobody should set them.
    ...(/^(Written by|Set from)/.test(raw.description ?? '') && { managed: true }),
    description: raw.description ?? '',
  };
};

export const describe = async (root) => {
  const folder = `${root}src/components/`;
  const files = readdirSync(folder).filter((file) => file.endsWith('.ts')).sort();
  const sources = [...files.map((file) => ({ file, path: `src/components/${file}` })), { file: 'base.ts', path: 'src/base.ts' }].map((entry) => ({ ...entry, text: readFileSync(`${root}${entry.path}`, 'utf8') }));
  const manifest = await create({
    modules: sources.map(({ path, text }) => ts.createSourceFile(path, text, ts.ScriptTarget.ES2022, true)),
    plugins: litPlugin(),
    context: { dev: false },
  });
  const { ICON_NAMES } = await import(`${root}dist/icons/icons.js`);
  const known = sets(sources, ICON_NAMES);
  const pageList = pages();

  const elements = manifest.modules.flatMap((module) => {
    module.path = module.path.replace('src/', '').replace('.ts', '.js');
    return module.declarations.filter((item) => item.tagName).map((item) => {
      // The base class sends events by a name it is given, which the analyzer reads as an event called "name".
      item.events = item.events?.filter((event) => event.name !== 'name');
      // `hidden` is watched and not declared: every element in HTML has it.
      item.attributes = item.attributes?.filter((attribute) => attribute.type);
      return {
        tag: item.tagName,
        class: item.name,
        module: module.path,
        page: pageList.find((page) => page.elements.includes(item.tagName))?.slug,
        description: item.description.replaceAll('\n', ' '),
        attributes: (item.attributes ?? []).map((raw) => attribute(raw, known)),
        slots: (item.slots ?? []).map(({ name, description }) => ({ name, description })),
        events: (item.events ?? []).map(({ name, type, description }) => ({ name, detail: type.text.match(/^CustomEvent<([\s\S]*)>$/)?.[1] ?? 'null', cancelable: /cancel it/i.test(description), description })),
        cssProperties: (item.cssProperties ?? []).map(({ name, description, default: value }) => ({ name, default: value, description })),
      };
    });
  });
  return { manifest, elements, pageList, icons: ICON_NAMES };
};

const REACT_TYPE = { string: 'string', number: 'number', boolean: 'boolean' };
const quote = (name) => (/^\w+$/.test(name) ? name : `'${name}'`);

const reactTypes = (elements) => {
  const element = ({ tag, class: name, attributes, events }) => {
    const props = attributes.filter((item) => !item.managed).flatMap((item) => {
      const type = item.values ? item.values.map((value) => `'${value}'`).join(' | ') : REACT_TYPE[item.type] ?? `${name}['${item.property ?? item.name}']`;
      const lines = [`      /** ${item.description.replaceAll('\n', ' ')} */`, `      ${quote(item.name)}?: ${type};`];
      if (item.property) lines.push(`      ${item.property}?: ${type};`);
      return lines;
    });
    const handlers = events.flatMap(({ name: event, detail, description }) => [`      /** ${description} */`, `      on${event}?: (event: CustomEvent<${detail}>) => void;`]);
    return [`    '${tag}': Base<${name}> & {`, ...props, ...handlers, '    };'].join('\n');
  };
  const imports = Object.entries(Object.groupBy(elements, (item) => item.module)).map(([module, items]) => `import type { ${items.map((item) => item.class).join(', ')} } from './${module}';`);
  return `// Written by scripts/meta.mjs. Add \`import type {} from 'spacex-unofficial-design-system/react'\` once and every tag is typed. React 19 or newer.
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
${imports.join('\n')}

type Base<T> = Omit<DetailedHTMLProps<HTMLAttributes<T>, T>, 'label' | 'color' | 'title'> & { title?: string };

declare module 'react' {
  /** The variables of the system in a \`style\`: \`{ '--spx-u': '0.6px' }\`. */
  interface CSSProperties {
    [variable: \`--spx-\${string}\`]: string | number | undefined;
  }
  namespace JSX {
    interface IntrinsicElements {
${elements.map(element).join('\n').replace(/^/gm, '  ')}
    }
  }
}
`;
};

/** `base` is where docs/ is from the file: beside dist/ in the package, at the root of the site. */
export const llms = ({ version, pageList, elements }, base = '../docs/') => {
  const line = (page) => `- [${page.title}](${base}components/${page.slug}.md) (${page.elements.map((tag) => `\`${tag}\``).join(', ')}): ${page.summary}`;
  return `# SpaceX Unofficial Design System (spacex-unofficial-design-system) ${version}

> An unofficial design system rebuilt from photographs of Crew Dragon's flight displays. ${elements.length} web components, tokens that name the photograph each value was read from, and a checker. Not made by, endorsed by or connected to SpaceX or NASA.

Load \`spacex-unofficial-design-system/spacex.css\` and \`spacex-unofficial-design-system\` (or \`dist/spacex.js\` from a script tag), then write the tags as HTML. An attribute with a closed set takes only the values listed for it, so look a tag up before writing it: \`npx spacex-unofficial-design-system component spx-button\`. Then run \`npx spacex-unofficial-design-system check <files>\`, which finds tags, attributes, values and variables that don't exist.

Rules that hold on every screen:

- Color means something is happening. A value that is fine is white. Blue is a rate or progress, green is an error inside its limit, yellow is a caution, red is a warning.
- A command that reaches the craft is \`<spx-button kind="command">\`. It arms on the screen and is sent by \`<spx-key action="execute">\`.
- Every number has its unit, set by the \`unit\` attribute.
- Sizes are display px times \`var(--spx-u)\`: \`calc(var(--spx-space-row) * var(--spx-u))\`. Colors are \`var(--spx-color-*)\`, never a hex.
- Everything is dark, as on the craft. \`class="spx spx-white"\` turns a page white for reading in daylight, \`class="spx spx-system"\` follows the light or dark of the reader's system, and \`class="spx-dark"\` keeps a screen inside it dark.

Read next: [the design rules](${base}DESIGN.md), [DESIGN.md for plain HTML and CSS, without the package](https://spacexdesign.dev/DESIGN.md), [tokens](${base}TOKENS.md), [where the values come from](${base}EVIDENCE.md).

## Patterns

${readPatterns().map(({ slug, title, summary }) => `- [${title}](${base}patterns/${slug}.md): ${summary}`).join('\n')}

${GROUPS.map((group) => `## ${group}\n\n${pageList.filter((page) => page.group === group).map(line).join('\n')}`).join('\n\n')}
`;
};

/** docs/TOKENS.md, so a person on GitHub reads the same table the site shows. */
const tokensDoc = ({ tokens }) => {
  const cell = (text) => text.replaceAll('|', '\\|');
  const row = (cells) => `| ${cells.join(' | ')} |`;
  const table = ([category, group]) => {
    const color = category === 'color';
    const heads = ['Variable', color ? 'Dark' : 'Value', ...(color ? ['White'] : []), 'Use', 'Basis', 'Read from'];
    const rows = Object.entries(group).map(([key, token]) =>
      row([`\`--spx-${category}-${key}\``, `\`${cell(token.value)}\``, ...(color ? [token.white ? `\`${token.white}\`` : 'the same'] : []), cell(token.use), token.basis, cell(token.evidence)]),
    );
    return [`## ${category[0].toUpperCase()}${category.slice(1)}`, '', row(heads), row(heads.map(() => '---')), ...rows, ''].join('\n');
  };
  return `# Tokens

Written by \`scripts/meta.mjs\` from \`src/tokens\`. Edit the source, then run \`pnpm build\`.

\`basis\` says how far to trust a value. \`measured\` was read off a photograph. \`inferred\` is in the photograph, but glare or blur made the number a judgment. \`standard\` comes from NASA-STD-3001 Volume 2. \`ours\` was chosen by us, because nothing shows it. Frames named discovery1 to discovery15 and ui1 are listed in [EVIDENCE.md](EVIDENCE.md).

A color has two values. \`Dark\` is the one from the displays, and the basis speaks of it. \`White\` is for the class \`spx-white\`, and for \`spx-system\` where the reader's system is light. Every one of those is ours.

Sizes, spaces, lines and shapes are in display px, on a screen 1920 wide. Multiply them by \`var(--spx-u)\`.

${Object.entries(tokens).map(table).join('\n')}`;
};

/** The design rules, for `spacex-unofficial-design-system rules` and the MCP server. Links to other files read as commands there. */
const rules = (root) => {
  const read = (file) => readFileSync(`${root}docs/${file}`, 'utf8').trim();
  return Object.fromEntries([['overview', read('DESIGN.md')], ...['color', 'type', 'layout', 'commands', 'motion', 'words'].map((topic) => [topic, read(`design/${topic}.md`)])].map(([topic, text]) => [topic, text.replace(/\[design\/(\w+)\.md\]\([^)]*\)/g, '`npx spacex-unofficial-design-system rules $1`')]));
};

/** Every example as a whole page in dist/examples, with its bar filled in. Returns the name and title of each. */
const writeScreens = (dist) => {
  mkdirSync(`${dist}examples`, { recursive: true });
  return Object.fromEntries(
    examples().map((example) => {
      writeFileSync(`${dist}examples/${example.name}.html`, page(example, { css: '../spacex.css', js: '../spacex.js', models: '../models.js', start: true }));
      return [example.name, example.title];
    }),
  );
};

const BASIS = {
  measured: 'Read off a photograph, with a number behind it',
  inferred: 'Visible in a photograph, but glare, blur or exposure made the number a judgment',
  standard: 'From NASA-STD-3001 Volume 2',
  ours: 'Chosen here, because nothing shows it',
};

/** The table at the top of docs/EVIDENCE.md: how many tokens stand on each kind of evidence. */
const basisTable = ({ tokens }) => {
  const all = Object.values(tokens).flatMap((group) => Object.values(group));
  return ['| Basis | Means | Tokens |', '| --- | --- | --- |', ...Object.entries(BASIS).map(([basis, means]) => `| \`${basis}\` | ${means} | ${all.filter((token) => token.basis === basis).length} |`)].join('\n');
};

export const writeMeta = async ({ root, dist, parts }) => {
  const { version } = JSON.parse(readFileSync(`${root}package.json`, 'utf8'));
  const found = { version, ...(await describe(root)) };
  const { manifest, elements, pageList, icons } = found;
  writeFileSync(`${dist}custom-elements.json`, `${JSON.stringify(manifest, null, 1)}\n`);
  writeFileSync(`${dist}meta.json`, `${JSON.stringify({ version, elements, pages: pageList, icons, tokens: parts.tokens, rules: rules(root), patterns: Object.fromEntries(readPatterns().map(({ slug, title, body }) => [slug, `# ${title}\n\n${body}`])), screens: writeScreens(dist) }, null, 1)}\n`);
  writeFileSync(`${dist}react.d.ts`, reactTypes(elements));
  writeFileSync(`${dist}llms.txt`, llms(found));
  writeFileSync(`${root}docs/TOKENS.md`, tokensDoc(parts));
  writeFileSync(`${root}DESIGN.md`, designMd({ root, tokens: parts.tokens, icons: (await import(`${root}dist/icons/icons.js`)).icons }));
  const evidence = readFileSync(`${root}docs/EVIDENCE.md`, 'utf8');
  writeFileSync(`${root}docs/EVIDENCE.md`, evidence.replace(/(<!-- basis -->\n)[\s\S]*?(<!-- \/basis -->)/, `$1\n${basisTable(parts)}\n\n$2`));
  const homeless = elements.filter((element) => !element.page).map((element) => element.tag);
  if (homeless.length) console.warn(`No page in docs/components for ${homeless.join(', ')}`);
  return found;
};
