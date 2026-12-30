import type { Attribute, ElementMeta, Meta, Page } from './meta.ts';

const kind = ({ type, values, shape }: Attribute) => values?.map((value) => `\`${value}\``).join(', ') ?? (shape ? `JSON, \`${shape}\`` : type);

/** One element's attributes, slots and events as Markdown tables. */
export const api = (element: ElementMeta): string => {
  const table = (title: string, head: string[], rows: string[][]) =>
    rows.length ? `\n**${title}**\n\n| ${head.join(' | ')} |\n| ${head.map(() => '---').join(' | ')} |\n${rows.map((row) => `| ${row.map((cell) => cell.replace(/^- /, '').replace(/\n+- /g, '<br>').replaceAll('\n', ' ').replaceAll('|', '\\|')).join(' | ')} |`).join('\n')}\n` : '';
  const own = element.attributes.filter((item) => !item.managed);
  return `### \`${element.tag}\`

${element.description}
${table('Attributes', ['Name', 'Takes', 'Default', 'What it does'], own.map((item) => [`\`${item.name}\``, kind(item), item.default ? `\`${item.default}\`` : '', item.description]))}${table('Slots', ['Name', 'Holds'], element.slots.map((slot) => [slot.name ? `\`${slot.name}\`` : 'default', slot.description]))}${table(
    'Events',
    ['Name', 'Detail', 'When'],
    element.events.map((event) => [`\`${event.name}\``, `\`${event.detail}\``, event.description]),
  )}${table('CSS variables', ['Name', 'Default', 'What it sets'], element.cssProperties.map((item) => [`\`${item.name}\``, item.default ?? '', item.description]))}`;
};

/** Finds a page by its tag, its slug or its title. */
export const findPage = (meta: Meta, name: string): Page | undefined => {
  const wanted = name.toLowerCase().replace(/^<|>$/g, '');
  return meta.pages.find((page) => page.slug === wanted || page.elements.includes(wanted) || page.elements.includes(`spx-${wanted}`) || page.title.toLowerCase() === wanted);
};

export const pageText = (meta: Meta, page: Page): string =>
  `# ${page.title}\n\n${page.body}\n\n## API\n\n${page.elements.map((tag) => api(meta.elements.find((element) => element.tag === tag)!)).join('\n')}`;

export const listText = (meta: Meta): string =>
  [...new Set(meta.pages.map((page) => page.group))]
    .map((group) => `## ${group}\n${meta.pages.filter((page) => page.group === group).map((page) => `- ${page.elements.join(', ')}: ${page.summary}`).join('\n')}`)
    .join('\n\n');

/** The name of each pattern, its title and its first sentence. */
export const patternsText = (meta: Meta): string =>
  Object.entries(meta.patterns)
    .map(([name, text]) => {
      const [title, summary] = text.split('\n\n');
      return `- ${name}: ${title!.replace('# ', '')}. ${summary!.replaceAll('\n', ' ')}`;
    })
    .join('\n');

export const tokensText = (meta: Meta, category?: string): string =>
  Object.entries(meta.tokens)
    .filter(([name]) => !category || name === category)
    .map(([name, group]) => {
      const px = ['size', 'space', 'line', 'shape'].includes(name) ? ' (display px, multiply by var(--spx-u))' : '';
      return `## ${name}${px}\n${Object.entries(group).map(([key, token]) => `- --spx-${name}-${key}: ${token.value}${token.white ? `, on white ${token.white}` : ''}. ${token.use}`).join('\n')}`;
    })
    .join('\n\n');
