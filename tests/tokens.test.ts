import { describe, expect, it } from 'vitest';
import { color, motion, scaled, shape, tokens } from '../src/tokens/index.ts';

type Name = keyof typeof color;

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (front: Name, back: Name) => {
  const [light = 0, dark = 0] = [luminance(color[front].value), luminance(color[back].value)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

const GROUNDS: Name[] = ['canvas', 'well', 'bar', 'surface'];
const WORDS: Name[] = ['text', 'text-soft', 'rate', 'nominal', 'caution', 'degraded', 'warning-text'];

describe('contrast, as docs/design/color.md promises it', () => {
  for (const ground of GROUNDS) {
    it.each(WORDS)(`%s reads at 6 to 1 on ${ground}`, (word) => expect(contrast(word, ground)).toBeGreaterThanOrEqual(6));
    it(`the outline of a warning reads at 4.2 to 1 on ${ground}`, () => expect(contrast('warning', ground)).toBeGreaterThanOrEqual(4.2));
    it(`a faint word reads at 4.4 to 1 on ${ground}`, () => expect(contrast('text-faint', ground)).toBeGreaterThanOrEqual(4.4));
  }
  it('white and caution read on a raised ground', () => {
    expect(contrast('text', 'raised')).toBeGreaterThanOrEqual(6);
    expect(contrast('caution', 'raised')).toBeGreaterThanOrEqual(4.5);
  });
  it('the words on a picked, white control read at 6 to 1', () => expect(contrast('text-invert', 'text')).toBeGreaterThanOrEqual(6));
});

describe('every token', () => {
  const all = Object.entries(tokens).flatMap(([category, group]) => Object.entries(group).map(([key, token]) => ({ name: `${category}-${key}`, token })));
  it.each(all)('$name says what it is for and where it was read', ({ token }) => {
    expect(['measured', 'inferred', 'standard', 'ours']).toContain(token.basis);
    expect(token.use.length).toBeGreaterThan(5);
    expect(token.evidence.length).toBeGreaterThan(5);
  });
  it('names no measurement without a photograph or a number behind it', () => {
    for (const { name, token } of all.filter((item) => item.token.basis === 'measured')) expect(token.evidence, name).toMatch(/discovery\d|ui1|jsc\d|\d/);
  });
  it('gives lengths as bare numbers, so each can be multiplied by the unit', () => {
    for (const category of scaled) for (const [key, token] of Object.entries(tokens[category])) expect(Number(token.value), `${category}-${key}`).not.toBeNaN();
  });
});

describe('what the standard asks for', () => {
  it('a press is answered inside 0.1 s and a popup is in place inside 0.5 s', () => {
    expect(parseInt(motion.press.value)).toBeLessThanOrEqual(100);
    expect(parseInt(motion.enter.value)).toBeLessThanOrEqual(500);
  });
  it('the default target is above the floor of 60', () => expect(Number(shape.target.value)).toBeGreaterThanOrEqual(60));
});
