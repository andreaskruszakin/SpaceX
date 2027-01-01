import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { designMd } from '../scripts/design.mjs';
import { icons } from '../src/icons/icons.ts';
import * as tokens from '../src/tokens/index.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const file = readFileSync(`${root}DESIGN.md`, 'utf8');
const code = [...file.matchAll(/^```(?:css|html|js)\n([\s\S]*?)\n```$/gm)].map(([, text]) => text).join('\n');

describe('DESIGN.md', () => {
  it('is what the tokens, the docs and the icons say today. If not, run pnpm build', () => expect(file).toBe(designMd({ root, tokens: tokens.tokens, icons })));

  it('says at the top that it is unofficial, and what it does not describe', () => {
    const top = file.split(/^---$/m)[2]!.split('\n## ')[0]!;
    expect(top).toContain('unofficial');
    expect(top).toContain('does not describe spacex.com');
  });

  it('needs nothing that is not in it', () => {
    const named = (text: string) => new Set([...text.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name));
    const written = new Set([...code.matchAll(/(--[\w-]+):/g)].map(([, name]) => name));
    expect([...named(code)].filter((name) => !written.has(name!))).toEqual([]);
    // A class in the HTML that the stylesheet doesn't have is a part that an agent would draw without a look.
    const styled = new Set([...code.matchAll(/\.([a-z][\w-]*)/g)].map(([, name]) => name));
    const used = [...code.matchAll(/class="([^"]+)"/g)].flatMap(([, names]) => names!.split(' '));
    expect(used.filter((name) => !styled.has(name))).toEqual([]);
    expect(code).not.toMatch(/<spx-/);
  });

  it('points to addresses and never to a file beside it, because it is read alone', () => expect(file).not.toMatch(/\]\((?!https:|#)/));
});
