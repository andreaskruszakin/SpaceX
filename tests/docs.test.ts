import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Meta } from '../src/cli/meta.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const meta = JSON.parse(read('dist/meta.json')) as Meta;

describe('every element', () => {
  it.each(meta.elements)('$tag has a page, a description and a sentence for each attribute', (element) => {
    expect(meta.pages.some((page) => page.elements.includes(element.tag))).toBe(true);
    expect(element.description.length).toBeGreaterThan(10);
    for (const attribute of element.attributes) expect(attribute.description, `${element.tag} ${attribute.name}`).toBeTruthy();
    for (const event of element.events) expect(event.description, `${element.tag} ${event.name}`).toBeTruthy();
  });
});

describe('every component page', () => {
  it.each(meta.pages)('$slug says when, when not, what is wrong, how it is heard and where it was seen', (page) => {
    for (const heading of ['Use it for', 'Use something else when', 'Examples', 'Right and wrong', 'Accessibility', 'Where it comes from']) expect(page.body).toContain(`## ${heading}`);
    expect(page.examples.filter((example) => example.kind === 'right')).not.toHaveLength(0);
    expect(page.examples.filter((example) => example.kind === 'wrong')).not.toHaveLength(0);
    for (const other of page.related) expect(meta.pages.map((item) => item.slug)).toContain(other);
  });
});

const markdown = (folder: string): string[] =>
  readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? markdown(join(folder, entry.name)) : entry.name.endsWith('.md') ? [join(folder, entry.name)] : []));
const pages = [...markdown('docs'), ...readdirSync(root).filter((file) => file.endsWith('.md'))];

describe('every Markdown file', () => {
  it.each(pages)('%s links only to files that exist', (file) => {
    const links = [...read(file).matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g), ...read(file).matchAll(/(?:src|srcset|href)="(?!https?:|#|mailto:)([^"#]+)"/g)].map((match) => match[1]!);
    // Attributes inside code are examples of a page, not links of ours.
    const own = links.filter((link) => !link.startsWith('node_modules/') && !link.startsWith('/'));
    for (const link of own) expect(existsSync(join(root, normalize(join(dirname(file), link)))), `${file} → ${link}`).toBe(true);
  });
});

describe('every finished screen', () => {
  const rows = [...read('docs/EVIDENCE.md').split('\n## The screens\n')[1]!.split('\n## ')[0]!.matchAll(/^\| \[([\w-]+)\]\(\.\.\/examples\/\1\.html\) \| (.+) \| (.+) \| (.+) \|$/gm)];
  it('says what it was read from and what in it is ours', () => expect(rows.map(([, name]) => name).sort()).toEqual(Object.keys(meta.screens).sort()));
  it('names every photograph it was measured on', () => {
    const { screens } = JSON.parse(read('fidelity/results.json')) as { screens: { screen: string; photo: string }[] };
    for (const { screen, photo } of screens) expect(rows.find(([, name]) => name === screen)?.[2], screen).toContain(photo);
  });
});

describe('a number in a sentence', () => {
  // Everything here was wrong once, because someone added a screen or read a token again and the README didn't hear of it.
  const words = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const readme = read('README.md');
  const basis = Object.fromEntries([...read('docs/EVIDENCE.md').matchAll(/^\| `(\w+)` \|.*\| (\d+) \|$/gm)].map(([, name, count]) => [name, count]));

  it('counts the elements and the screens there are', () => {
    expect(readme).toContain(`${meta.elements.length} web components`);
    const screens = words[Object.keys(meta.screens).length]!;
    for (const file of ['README.md', 'docs/DESIGN.md']) expect(read(file).toLowerCase(), file).toMatch(new RegExp(`${screens} (come with it|finished screens)`));
    expect(readme.toLowerCase()).toContain(`${screens} whole screens`);
  });
  it('counts the tokens the way the evidence does', () => {
    const { measured, inferred, standard, ours } = basis;
    const all = [measured, inferred, standard, ours].reduce((sum, count) => sum + Number(count), 0);
    expect(readme).toMatch(new RegExp(`Of the ${all} tokens, ${measured} were measured, ${inferred} are judgments .*, ${standard} come from a NASA standard and ${ours} are our own`));
    expect(readme).toContain(`${all} tokens name the picture`);
  });
  it('says how close it is the way the last measurement did', () => {
    const { said } = JSON.parse(read('fidelity/results.json')) as { said: string };
    expect(read('docs/QUESTIONS.md')).toContain(said);
  });
});

describe('an agent', () => {
  it('finds the overview short enough to read whole', () => expect(read('docs/DESIGN.md').split('\n').length).toBeLessThanOrEqual(100));
  it.each(readdirSync(join(root, 'docs/design')))('finds %s under 150 lines', (file) => expect(read(`docs/design/${file}`).split('\n').length).toBeLessThanOrEqual(150));
  it('is told about nothing that was left out of the package', () => {
    const list = read('dist/llms.txt');
    for (const page of meta.pages) expect(list).toContain(page.title);
    for (const name of Object.keys(meta.patterns)) expect(list).toContain(`patterns/${name}.md`);
  });
});
