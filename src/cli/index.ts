#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { check } from './check.ts';
import { findPage, listText, pageText, patternsText, tokensText } from './docs.ts';
import { init } from './init.ts';
import { serve } from './mcp.ts';
import { readMeta, readScreen } from './meta.ts';

const HELP = `spacex-unofficial-design-system <command>

  rules [topic]         how to design with it: color, type, layout, commands, words
  components            every element and what it is for
  component <tag>       when to use one, examples, and its attributes
  pattern [name]        what several elements do together: a command, an alarm, a procedure
  screen [name]         a finished screen to start from
  icons                 the names of the glyphs
  tokens [category]     the CSS variables: color, font, size, space, line, shape, motion
  check <files...>      finds what doesn't exist or doesn't fit: tags, values, units, colors
  init                  tells the agents in this project how the system works
  mcp                   the same answers as tools, over the Model Context Protocol`;

const CHECKED = new Set(['.html', '.htm', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte', '.astro', '.mdx', '.css']);

/** A folder means every file in it that can hold markup. */
const files = (path: string): string[] => {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.') && !['node_modules', 'dist', 'build', 'out'].includes(entry.name))
    .flatMap((entry) => (entry.isDirectory() ? files(join(path, entry.name)) : CHECKED.has(extname(entry.name)) ? [join(path, entry.name)] : []));
};

/** Short for a file in this project, whole for one outside it. */
const name = (file: string) => {
  const short = relative(process.cwd(), file);
  return short.startsWith('..') ? file : short;
};

const fail = (message: string) => {
  console.error(message);
  process.exitCode = 1;
};

const [command, ...rest] = process.argv.slice(2);
const help = !command || command === 'help' || [command, ...rest].some((word) => word === '--help' || word === '-h');
const meta = readMeta();

/** Prints one entry of a list, or says what the list holds. */
const pick = (list: Record<string, string>, name: string, what: string, read: (name: string) => string) => {
  if (Object.hasOwn(list, name)) console.log(read(name));
  else fail(`No ${what} called "${name}". They are ${Object.keys(list).join(', ')}.`);
};

if (help) console.log(HELP);
else if (command === 'rules') pick(meta.rules, rest[0] ?? 'overview', 'topic', (name) => meta.rules[name]!);
else if (command === 'pattern' && !rest[0]) console.log(patternsText(meta));
else if (command === 'pattern') pick(meta.patterns, rest[0]!, 'pattern', (name) => meta.patterns[name]!);
else if (command === 'screen' && !rest[0]) console.log(Object.entries(meta.screens).map(([name, title]) => `${name}: ${title}`).join('\n'));
else if (command === 'screen') pick(meta.screens, rest[0]!, 'screen', readScreen);
else if (command === 'components') console.log(listText(meta));
else if (command === 'component') {
  const page = findPage(meta, rest[0] ?? '');
  if (page) console.log(pageText(meta, page));
  else fail(`No element called "${rest[0] ?? ''}". Run \`npx spacex-unofficial-design-system components\` for the list.`);
} else if (command === 'icons') console.log(meta.icons.join('\n'));
else if (command === 'tokens') {
  if (rest[0] && !Object.hasOwn(meta.tokens, rest[0])) fail(`No category called "${rest[0]}". They are ${Object.keys(meta.tokens).join(', ')}.`);
  else console.log(tokensText(meta, rest[0]));
} else if (command === 'check') {
  if (!rest.length) fail('Name a file or a folder: npx spacex-unofficial-design-system check src');
  else {
    try {
      const list = rest.flatMap(files);
      let count = 0;
      for (const file of list) {
        for (const { line, column, message } of check(readFileSync(file, 'utf8'), meta, file)) {
          count++;
          console.log(`${name(file)}:${line}:${column}  ${message}`);
        }
      }
      const read = `${list.length} ${list.length === 1 ? 'file' : 'files'}`;
      if (count) fail(`\n${count} ${count === 1 ? 'problem' : 'problems'} in ${read}.`);
      else console.log(`No problems in ${read}.`);
    } catch (error) {
      const { code, path, message } = error as NodeJS.ErrnoException;
      fail(code === 'ENOENT' ? `There is no file or folder called ${path}.` : message);
    }
  }
} else if (command === 'init') {
  try {
    const done = init(process.cwd());
    console.log(done.length ? done.join('\n') : 'Nothing to do. This project already knows.');
  } catch (error) {
    fail((error as Error).message);
  }
} else if (command === 'mcp') serve(meta);
else if (command === '--version' || command === '-v') console.log(meta.version);
else fail(`No command called "${command}".\n\n${HELP}`);
