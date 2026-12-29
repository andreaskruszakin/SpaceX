import type { ElementMeta, Meta } from './meta.ts';

export interface Problem {
  line: number;
  column: number;
  message: string;
}

/** An opening or closing tag. Quoted strings and one level of nested braces may hold a `>`. */
const TAG = /<(\/?)(qd-[\w-]*)((?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[^>"'{])*)>/g;
const ATTRIBUTE = /([^\s"'<>/=]+)(?:\s*=\s*("[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[^\s"'>]+))?/g;
/** Any element may carry these. */
const GLOBAL = /^(id|class|className|style|slot|key|ref|hidden|title|tabindex|tabIndex|role|part|dir|lang|inert|is|children|suppressHydrationWarning|data-.+|aria-.+|v-.+|on[A-Z]?.+)$/;
/** Vue, Svelte, Lit and Angular bindings: the name is ours, the value is code. */
const BOUND = /^(?::|\.|\?|bind:|\[)([\w-]+)\]?$/;
/** Variables that aren't tokens and are still meant to be set. */
const VARIABLES = ['--qd-u', '--qd-type-floor', '--qd-font-legend'];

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

interface Open {
  tag: string;
  at: number;
  end: number;
  children: Map<string, number>;
}

/** A tag inside a comment is a note to a person. Blanked at the same length, so every line and column stays right. */
const uncommented = (text: string) => text.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));

/** Finds what a type checker can't see in HTML: tags, attributes and values that don't exist, and parts out of place. */
export const check = (source: string, meta: Meta): Problem[] => {
  const text = uncommented(source);
  const problems: { at: number; message: string }[] = [];
  const say = (at: number, message: string) => problems.push({ at, message });
  const elements = new Map(meta.elements.map((element) => [element.tag, element]));
  const rules = meta.pages.flatMap((page) => page.children);
  const open: Open[] = [];

  const close = (item: Open, at: number) => {
    const inside = text.slice(item.end, at);
    // A loop or a template fills in the rest, so there is nothing to count.
    if (/[{]|v-for|<slot/.test(inside)) return;
    for (const rule of rules.filter((rule) => rule.parent === item.tag)) {
      const count = item.children.get(rule.child) ?? 0;
      if (rule.max && count > rule.max) say(item.at, `<${item.tag}> holds ${rule.max} <${rule.child}> at most, and this one has ${count}.`);
      if (count < rule.min) say(item.at, `<${item.tag}> needs ${rule.min} <${rule.child}> or more, and this one has ${count}.`);
    }
  };

  const attributes = (element: ElementMeta, source: string, at: number) => {
    const given = new Map<string, string | undefined>();
    for (const match of source.matchAll(ATTRIBUTE)) {
      const [, raw = '', quoted] = match;
      if (raw.startsWith('@') || raw.startsWith('{') || raw.startsWith('(') || raw.startsWith('#')) continue;
      const place = at + match.index;
      const bound = raw.match(BOUND)?.[1];
      const name = bound ?? raw;
      const literal = quoted?.match(/^["']([\s\S]*)["']$/)?.[1] ?? (quoted?.startsWith('{') ? quoted.match(/^\{\s*["']([^"']*)["']\s*\}$/)?.[1] : quoted);
      const value = bound || literal?.includes('{{') || literal?.includes('${') ? undefined : literal;
      const known = element.attributes.find((item) => item.name === name || item.property === name);
      given.set(known?.name ?? name, value);

      const event = name.match(/^on([A-Z]\w*)$/)?.[1];
      if (event && element.events.some((item) => item.name === event.toLowerCase())) say(place, `React listens to this event with on${event.toLowerCase()}, in lower case.`);
      if (!known) {
        if (GLOBAL.test(name)) continue;
        say(place, `<${element.tag}> has no attribute ${name}.${nearest(name, element.attributes.filter((item) => !item.managed).map((item) => item.name)) || ` It takes ${element.attributes.filter((item) => !item.managed).map((item) => item.name).join(', ') || 'none'}.`}`);
        continue;
      }
      if (known.managed) say(place, `${name} is written by the component, so what you set here is overwritten. ${known.description}`);
      if (value === undefined) continue;
      if (known.values && !known.values.includes(value)) {
        const list = known.values.length > 12 ? `Run \`npx quietdark icons\` for the list.` : `It takes ${known.values.join(', ')}.`;
        say(place, `${name}="${value}" doesn't exist on <${element.tag}>.${nearest(value, known.values)} ${list}`);
      }
      if (known.type === 'number' && value.trim() && Number.isNaN(Number(value))) say(place, `${name} takes a number, and "${value}" isn't one.`);
    }

    const style = given.get('style');
    const hex = style?.match(/#[\da-f]{3,8}\b/i)?.[0];
    if (hex) say(at, `${hex} in a style. Use a color token, such as var(--qd-color-text).`);
    const name = element.attributes.find((item) => item.name === 'heading' || item.name === 'label')?.name;
    if (given.has('title') && name && !given.has(name)) say(at, `title is a tooltip. Name <${element.tag}> with ${name}.`);
    if (element.tag === 'qd-readout' && !given.has('unit') && /^[−+-]?\d+(\.\d+)?\s*(°|%|[a-zµ]+(\/[a-z]+)?)$/i.test(given.get('value') ?? '')) say(at, `The unit goes in unit, so it is set smaller than the number: value="${given.get('value')!.match(/^[−+-]?\d+(\.\d+)?/)![0]}".`);
    return given;
  };

  for (const match of text.matchAll(TAG)) {
    const [whole, slash, tag = '', source = ''] = match;
    const at = match.index;
    if (slash) {
      const index = open.findLastIndex((item) => item.tag === tag);
      if (index >= 0) close(open.splice(index)[0]!, at);
      continue;
    }
    const element = elements.get(tag);
    if (!element) {
      say(at, `<${tag}> doesn't exist.${nearest(tag, [...elements.keys()])}`);
      continue;
    }
    const given = attributes(element, source, at + tag.length + 1);
    const parent = open.at(-1);
    parent?.children.set(tag, (parent.children.get(tag) ?? 0) + 1);

    const homes = rules.filter((rule) => rule.child === tag).map((rule) => rule.parent);
    if (homes.length && !homes.some((home) => open.some((item) => item.tag === home)) && (parent || !/^import /m.test(text))) say(at, `<${tag}> only works inside <${homes.join('> or <')}>.`);

    const slot = given.get('slot');
    const slots = parent && elements.get(parent.tag)?.slots;
    if (slot && slots && !slots.some((item) => item.name === slot)) say(at, `<${parent.tag}> has no slot "${slot}". It has ${slots.map((item) => item.name || 'the default one').join(', ')}.`);

    const end = at + whole.length;
    const closed = source.trimEnd().endsWith('/');
    if (tag === 'qd-button' && given.has('icon') && !given.has('label') && (closed || /^\s*<\/qd-button>/.test(text.slice(end)))) say(at, 'A button with only a glyph needs label, or nobody using a screen reader knows what it does.');
    if (!closed) open.push({ tag, at, end, children: new Map() });
  }

  const variables = new Set([...VARIABLES, ...Object.entries(meta.tokens).flatMap(([category, group]) => Object.keys(group).map((key) => `--qd-${category}-${key}`)), ...meta.elements.flatMap((element) => element.cssProperties.map((item) => item.name))]);
  for (const match of text.matchAll(/--qd-[a-z][\w-]*/g)) {
    if (!variables.has(match[0]) && !match[0].endsWith('-')) say(match.index, `There is no ${match[0]}.${nearest(match[0], [...variables])}`);
  }

  return problems
    .sort((a, b) => a.at - b.at)
    .map(({ at, message }) => {
      const before = text.slice(0, at).split('\n');
      return { line: before.length, column: before.at(-1)!.length + 1, message };
    });
};

