import type { ElementMeta, Meta } from './meta.ts';

export interface Problem {
  line: number;
  column: number;
  message: string;
}

/** Any element may carry these. */
const GLOBAL = /^(id|class|className|style|slot|key|ref|hidden|title|tabindex|tabIndex|role|part|dir|lang|inert|is|this|children|autofocus|autoFocus|accesskey|contenteditable|draggable|exportparts|nonce|popover|translate|suppressHydrationWarning|dangerouslySetInnerHTML|data-.+|aria-.+|v-.+|on[A-Z]?.+)$/;
/** Vue, Svelte, Lit and Angular bindings: the name is ours, the value is code. */
const BOUND = /^(?::|\.|\?|v-bind:|bind:|prop:|attr:|\[)(?:attr\.)?([\w-]+)(?:\.[\w.-]+)?\]?$/;
/** Directives, which have names of their own: `class:busy`, `use:tooltip`, `client:load`. */
const DIRECTIVE = /^[@(#]|^[a-z-]+:/;
/** Variables that aren't tokens and are still meant to be set. */
const VARIABLES = ['--spx-u', '--spx-type-floor', '--spx-font-legend'];

const distance = (a: string, b: string): number => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
};

const nearest = (word: string, options: string[]): string => {
  const [best] = options.map((option) => [distance(word, option), option] as const).sort((a, b) => a[0] - b[0]);
  return best && best[0] <= Math.max(2, word.length / 3) ? ` Did you mean ${best[1]}?` : '';
};

/** A regular expression, which only stands where a value can. */
const PATTERN = /\/(?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\//y;
/** Where a note or a pattern in code ends, or `at` when there is neither. Quotes and braces inside don't count. */
const aside = (text: string, at: number): number => {
  if (text[at] !== '/') return at;
  if (text[at + 1] === '/' && text[at - 1] !== ':') return Math.max(text.indexOf('\n', at), 0) || text.length;
  PATTERN.lastIndex = at;
  return /[(,=:[!&|?{;>]\s*$/.test(text.slice(Math.max(0, at - 20), at)) && PATTERN.test(text) ? PATTERN.lastIndex : at;
};

/** Where the string, the template or the braces that open at `at` end. A quote with no partner on its line is an apostrophe. */
const past = (text: string, at: number): number => {
  const mark = text[at]!;
  if (mark === '"' || mark === "'") {
    for (let i = at + 1; i < text.length && text[i] !== '\n'; i++) {
      if (text[i] === '\\') i++;
      else if (text[i] === mark) return i + 1;
    }
    return at + 1;
  }
  for (let i = at + 1; i < text.length; ) {
    const here = text[i]!;
    if (here === (mark === '{' ? '}' : mark)) return i + 1;
    const next = mark === '{' ? aside(text, i) : i;
    if (next > i) i = next;
    else if (mark === '{' ? '"\'`{'.includes(here) : here === '{' && text[i - 1] === '$') i = past(text, i);
    else i += here === '\\' ? 2 : 1;
  }
  return text.length;
};

interface Given {
  name: string;
  at: number;
  /** Left out for an attribute without a value, and for a value that is code. */
  value?: string;
}

/**
 * Reads a tag from the end of its name to its `>`. Quotes and braces may hold anything, another tag included. In Svelte
 * braces are code inside quotes too.
 */
const readTag = (text: string, from: number, svelte: boolean): { given: Given[]; end: number; closed: boolean; open: boolean } | undefined => {
  const given: Given[] = [];
  let open = false;
  for (let i = from; i < text.length; ) {
    const rest = /\s*(\/?>)?/y;
    rest.lastIndex = i;
    const [space, end] = rest.exec(text)!;
    i += space.length;
    if (end) return { given, end: i, closed: end === '/>', open };

    if (text.startsWith('//', i)) {
      i = aside(text, i);
      continue;
    }
    // Braces on their own bring attributes nobody can see from here: a spread, Svelte's {label}, a directive.
    const braces = text.startsWith('${', i) ? i + 1 : i;
    if (text[braces] === '{') {
      const next = past(text, braces);
      open ||= text.slice(braces + 1, next - 1).trim() !== '';
      i = next;
      continue;
    }
    const word = /[^\s"'<>/=]+/y;
    word.lastIndex = i;
    const name = word.exec(text)?.[0];
    if (!name) return undefined;
    const at = i;
    i += name.length;
    const equals = /\s*=\s*/y;
    equals.lastIndex = i;
    const sign = equals.exec(text)?.[0];
    if (!sign) {
      given.push({ name, at });
      continue;
    }
    i += sign.length;
    const start = i;
    const quote = text[i] === '"' || text[i] === "'" ? text[i] : undefined;
    if (quote) i++;
    while (i < text.length && (quote ? text[i] !== quote : !/\s|>/.test(text[i]!) && !text.startsWith('/>', i))) i = text[i] === '{' && (!quote || svelte || text[i - 1] === '$') ? past(text, i) : i + 1;
    const raw = text.slice(quote ? start + 1 : start, i);
    if (quote) i++;
    const value = quote ? raw : (/^\{\s*(["'`])([^"'`$]*)\1\s*\}$/.exec(raw)?.[2] ?? (raw.includes('{') ? undefined : raw));
    given.push({ name, at, ...(value !== undefined && !(svelte ? /\{/ : /\{\{|\$\{/).test(value) && { value }) });
  }
  return undefined;
};

interface Open {
  tag: string;
  at: number;
  end: number;
  children: Map<string, number>;
  /** The names its parts have, when one of them can be picked. */
  taken?: Set<string>;
  unread?: boolean;
}

/** Blanked at the same length, so every line and column stays right. */
const blank = (comment: string) => comment.replace(/[^\n]/g, ' ');
/** In code a string can hold the marks of a comment: a glob ends in one. */
const uncommentedCode = (text: string) => text.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`\n]*`|\/\*[\s\S]*?\*\//g, (found) => (found.startsWith('/*') ? blank(found) : found));
/** A tag inside a comment is a note to a person. */
const uncommented = (text: string, code: boolean) => {
  const rest = text.replace(/<!--[\s\S]*?-->|\{\s*\/\*[\s\S]*?\*\/\s*\}/g, blank);
  return code ? uncommentedCode(rest) : rest.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, uncommentedCode);
};

/** The numbers and the letters of a unit, together or apart: `393.3km`, `38 m³/h`. */
const WITH_UNIT = /^([−+-]?\d+(?:[.,]\d+)?)\s*(?:°\p{L}?|%|\p{L}[\p{L}\d³²·]*(?:\/\p{L}[\p{L}\d³²]*)?)$/u;
const CORNER = '-?[\\d.]+,-?[\\d.]+';
/** The corners of a pipe: `0,40 90,40; 90,40 90,90`. */
const RUNS = new RegExp(`^\\s*(?:${CORNER}(?:\\s+${CORNER})+\\s*(?:;\\s*|$))+$`);

/**
 * Finds what a type checker can't see in HTML: tags, attributes and values that don't exist, and parts out of place.
 * `file` is the name it came from, when there is one. Its ending tells a page from code.
 */
export const check = (source: string, meta: Meta, file = ''): Problem[] => {
  const page = file ? /\.html?$/i.test(file) : /<!doctype html/i.test(source);
  const svelte = /\.svelte$/i.test(file);
  const code = /\.([cm]?[jt]sx?|css)$/i.test(file) || (!file && !page && /^(import|export|const|function) /m.test(source));
  const text = uncommented(source, code);
  const problems: { at: number; message: string }[] = [];
  const say = (at: number, message: string) => problems.push({ at, message });
  const elements = new Map(meta.elements.map((element) => [element.tag, element]));
  const rules = meta.pages.flatMap((page) => page.children);
  const pickers = new Set(meta.elements.filter((element) => element.events.some((item) => item.name === 'update') && element.attributes.some((item) => item.name === 'value')).map((element) => element.tag));
  const open: Open[] = [];
  /** With `spx` on its body the page is drawn with our tokens from the ground up, so the rest of its CSS is ours to read too. */
  const ours = /<body\b[^>]*\bclass=["'][^"']*\bspx\b/i.test(text);

  /** What a color or a length written by hand should have been. `at` is where the CSS starts. */
  const styled = (rules: string, at: number) => {
    for (const { 0: whole, 1: name, 2: value = '', index } of rules.matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)) {
      const place = at + index + whole.length - value.length;
      const hex = /#[\da-f]{3,8}\b/i.exec(value);
      if (hex) say(place + hex.index, `${hex[0]} in a style. Use a color token, such as var(--spx-color-text).`);
      // A hairline of 1px is as thin as the glass can draw. `--spx-u` is where px belong.
      const px = name === '--spx-u' ? undefined : [...value.replace(/var\([^()]*\)/g, blank).matchAll(/(?<![\w.#-])(\d*\.?\d+)px\b/g)].find(([, size]) => Number(size) > 1);
      if (px) say(place + px.index, `${px[0]} doesn't scale with the display. Write calc(${px[1]} * var(--spx-u)).`);
    }
  };
  if (ours) {
    for (const { 0: block, index } of text.matchAll(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi)) for (const { 0: body, index: within } of block.matchAll(/\{[^{}]*\}/g)) styled(body, index + within);
    for (const { 0: found, 2: rules = '', index } of text.matchAll(/\sstyle=(["'])([^"']*)\1/gi)) styled(rules, index + found.length - rules.length - 1);
  }

  const close = (item: Open, at: number) => {
    if (item.unread) return;
    const inside = text.slice(item.end, at);
    // A loop or a template fills in the rest, so there is nothing to count.
    if (/[{]|v-for|<slot/.test(inside)) return;
    for (const rule of rules.filter((rule) => rule.parent === item.tag)) {
      const count = item.children.get(rule.child) ?? 0;
      if (rule.max && count > rule.max) say(item.at, `<${item.tag}> holds ${rule.max} <${rule.child}> at most, and this one has ${count}.`);
      if (count < rule.min) say(item.at, `<${item.tag}> needs ${rule.min} <${rule.child}> or more, and this one has ${count}.`);
    }
  };

  const attributes = (element: ElementMeta, list: Given[], open: boolean, at: number) => {
    const given = new Map<string, string | undefined>();
    for (const { name: raw, at: place, value: written } of list) {
      const bound = raw.match(BOUND)?.[1];
      if (!bound && DIRECTIVE.test(raw)) continue;
      const name = bound ?? raw;
      const value = bound ? undefined : written;
      const known = element.attributes.find((item) => item.name === name || item.property === name);
      given.set(known?.name ?? name, value);

      const event = name.match(/^on([A-Z]\w*)$/)?.[1];
      if (event && element.events.some((item) => item.name === event.toLowerCase())) say(place, `React listens to this event with on${event.toLowerCase()}, in lower case.`);
      const sent = name.match(/^on([a-z]+)$/)?.[1];
      if (value !== undefined && element.events.some((item) => item.name === sent)) say(place, `${name}="…" never runs, because a browser has no such handler. Use addEventListener('${sent}', …).`);
      if (!known) {
        if (GLOBAL.test(name)) continue;
        say(place, `<${element.tag}> has no attribute ${name}.${nearest(name, element.attributes.filter((item) => !item.managed).map((item) => item.name)) || ` It takes ${element.attributes.filter((item) => !item.managed).map((item) => item.name).join(', ') || 'none'}.`}`);
        continue;
      }
      if (known.managed) say(place, `${name} is written by the component, so what you set here is overwritten. ${known.description}`);
      if (value === undefined) continue;
      if (known.values && !known.values.includes(value)) {
        const list = known.values.length > 12 ? `Run \`npx spacex-unofficial-design-system icons\` for the list.` : `It takes ${known.values.join(', ')}.`;
        say(place, `${name}="${value}" doesn't exist on <${element.tag}>.${nearest(value, known.values)} ${list}`);
      }
      if (known.type === 'json' && value.trim()) {
        try {
          JSON.parse(value);
        } catch {
          say(place, `${name} takes JSON, and this isn't valid: ${known.shape}.`);
        }
      }
      if (known.type === 'boolean' && value.trim().toLowerCase() === 'false') say(place, `${name}="false" switches it on, because an attribute counts by being there. Leave ${name} off.`);
      if (element.tag === 'spx-pipe' && known.name === 'points' && value.trim() && !RUNS.test(value)) say(place, `points takes the corners of a run as x,y with spaces between them, and a semicolon before the next run: "0,40 90,40; 90,40 90,90".`);
      if (known.type === 'number' && value.trim() && Number.isNaN(Number(value))) say(place, `${name} takes a number, and "${value}" isn't one.`);
    }

    const hex = ours ? undefined : given.get('style')?.match(/#[\da-f]{3,8}\b/i)?.[0];
    if (hex) say(at, `${hex} in a style. Use a color token, such as var(--spx-color-text).`);
    const name = element.attributes.find((item) => item.name === 'heading' || item.name === 'label')?.name;
    if (given.has('title') && name && !given.has(name) && !open) say(at, `title is a tooltip. Name <${element.tag}> with ${name}.`);
    const number = !given.has('unit') && !open && element.attributes.some((item) => item.name === 'unit' && item.type === 'string') && WITH_UNIT.exec(given.get('value') ?? '')?.[1];
    if (number) say(at, `The unit goes in unit, so it is set smaller than the number: value="${number}".`);
    return given;
  };

  let read = 0;
  for (const match of text.matchAll(/<(\/?)(spx-[\w-]*)/g)) {
    const [whole, slash, tag = ''] = match;
    const at = match.index;
    // Inside the braces or the quotes of the tag before.
    if (at < read) continue;
    if (slash) {
      const index = open.findLastIndex((item) => item.tag === tag);
      if (index >= 0) close(open.splice(index)[0]!, at);
      continue;
    }
    const parts = readTag(text, at + whole.length, svelte);
    if (!parts) {
      // Nothing is known about it, so what stands inside isn't judged by it either.
      open.push({ tag, at, end: at + whole.length, children: new Map(), unread: true });
      continue;
    }
    const { closed, end } = parts;
    read = end;
    const element = elements.get(tag);
    if (!element) {
      say(at, `<${tag}> doesn't exist.${nearest(tag, [...elements.keys()])}`);
      continue;
    }
    const given = attributes(element, parts.given, parts.open, at);
    if (closed && page) say(at, `HTML has no <${tag} />. The browser puts everything after it inside. Write <${tag}></${tag}>.`);
    const parent = open.at(-1);
    parent?.children.set(tag, (parent.children.get(tag) ?? 0) + 1);

    const homes = rules.filter((rule) => rule.child === tag).map((rule) => rule.parent);
    if (homes.length && !homes.some((home) => open.some((item) => item.tag === home)) && (parent || !/^import /m.test(text))) say(at, `<${tag}> only works inside <${homes.join('> or <')}>.`);

    const value = given.get('value');
    const picker = homes.length && value ? open.findLast((item) => pickers.has(item.tag)) : undefined;
    if (picker) {
      picker.taken ??= new Set();
      if (picker.taken.has(value!)) say(at, `Another part of this <${picker.tag}> is called "${value}" too, so picking one picks both.`);
      picker.taken.add(value!);
    }

    const slot = given.get('slot');
    const slots = parent && elements.get(parent.tag)?.slots;
    if (slot && slots && !parent.unread && !slots.some((item) => item.name === slot)) say(at, `<${parent.tag}> has no slot "${slot}". It has ${slots.map((item) => item.name || 'the default one').join(', ')}.`);

    if (tag === 'spx-button' && given.has('icon') && !given.has('label') && !parts.open && (closed || /^\s*<\/spx-button>/.test(text.slice(end)))) say(at, 'A button with only a glyph needs label, or nobody using a screen reader knows what it does.');
    if (!closed) open.push({ tag, at, end, children: new Map() });
  }

  // A page may write its keys from a script, so the whole of it counts. A part of a page may stand beside its keys somewhere else.
  const command = page && /<body\b|<!doctype html/i.test(text) && !/action=["']?execute/.test(text) ? /<spx-button\b[^>]*\bkind=["']?(command|halt)\b/.exec(text) : null;
  if (command) say(command.index, `Nothing on this page can send a ${command[1]}. Add <spx-key action="execute"> to it.`);

  const variables = new Set([...VARIABLES, ...Object.entries(meta.tokens).flatMap(([category, group]) => Object.keys(group).map((key) => `--spx-${category}-${key}`)), ...meta.elements.flatMap((element) => element.cssProperties.map((item) => item.name))]);
  for (const match of text.matchAll(/--spx-[a-z][\w-]*/g)) {
    if (!variables.has(match[0]) && !match[0].endsWith('-')) say(match.index, `There is no ${match[0]}.${nearest(match[0], [...variables])}`);
  }

  return problems
    .sort((a, b) => a.at - b.at)
    .map(({ at, message }) => {
      const before = text.slice(0, at).split('\n');
      return { line: before.length, column: before.at(-1)!.length + 1, message };
    });
};

