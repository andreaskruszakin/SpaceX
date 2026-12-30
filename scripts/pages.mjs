// Reads docs/components/*.md. One file is one page on the site, one answer from the agent tools and a set of tests.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../docs/components/', import.meta.url));
const patternFolder = fileURLToPath(new URL('../docs/patterns/', import.meta.url));
const list = (text = '') => text.split(',').map((part) => part.trim()).filter(Boolean);

/** `spx-bar > spx-tab 1-5`: a tab only works in a bar, and a bar holds one to five. */
const childRule = (text) => {
  const [, parent, child, min, max] = text.match(/^(\S+) > (\S+)(?: (\d+)-(\d+))?$/) ?? [];
  if (!parent) throw new Error(`Can't read the children rule "${text}"`);
  return { parent, child, min: Number(min ?? 0), max: max ? Number(max) : undefined };
};

/** Every ```html fence, with the heading over it and the sentence after or before it. `right` and `wrong` mark a pair. */
const examples = (body) => {
  const found = [];
  let heading = '';
  let before = [];
  const lines = body.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const title = lines[i].match(/^#{2,3} (.+)/)?.[1];
    if (title) {
      heading = title;
      before = [];
      continue;
    }
    const fence = lines[i].match(/^```html ?(\w*)$/);
    if (!fence) {
      if (lines[i].trim()) before.push(lines[i].trim());
      continue;
    }
    const end = lines.indexOf('```', i);
    found.push({ title: heading, kind: fence[1] || 'example', text: before.join(' '), html: lines.slice(i + 1, end).join('\n') });
    before = [];
    i = end;
  }
  return found;
};

/** The lines between the two `---` at the top of a file, and what comes after them. */
const read = (file) => {
  const [, head, body] = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (!head) throw new Error(`${file} has no front matter`);
  return { fields: Object.fromEntries(head.split('\n').map((line) => [line.slice(0, line.indexOf(':')).trim(), line.slice(line.indexOf(':') + 1).trim()])), body: body.trim() };
};
const summary = (body) => body.split('\n\n')[0].replaceAll('\n', ' ');

export const readPage = (slug) => {
  const { fields, body } = read(`${folder}${slug}.md`);
  return {
    slug,
    title: fields.title,
    group: fields.group,
    order: Number(fields.order ?? 0),
    elements: list(fields.elements),
    children: list(fields.children).map(childRule),
    related: list(fields.related),
    summary: summary(body),
    body,
    examples: examples(body),
  };
};

export const GROUPS = ['Screen', 'Navigation', 'Values', 'Controls', 'Procedures', 'Messages', 'Flight instruments', 'Cabin and keys'];

export const pages = () =>
  readdirSync(folder)
    .filter((file) => file.endsWith('.md'))
    .map((file) => readPage(file.replace('.md', '')))
    .sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.order - b.order || a.title.localeCompare(b.title));

/** docs/patterns/*.md: what several elements do together. */
export const readPatterns = () =>
  readdirSync(patternFolder)
    .map((file) => {
      const { fields, body } = read(`${patternFolder}${file}`);
      return { slug: file.replace('.md', ''), title: fields.title, order: Number(fields.order), elements: list(fields.elements), summary: summary(body), body, examples: examples(body) };
    })
    .sort((a, b) => a.order - b.order);
