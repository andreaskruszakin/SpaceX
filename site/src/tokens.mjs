// The tokens page: every value drawn, with what it was read from.
import { escape, photographs } from './render.mjs';

const title = (word) => word[0].toUpperCase() + word.slice(1);
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const GROUND = ['void', 'canvas', 'well', 'bar', 'surface', 'field', 'raised', 'sky'];
const KEYS = ['bezel', 'bezel-edge', 'key', 'legend', 'guard'];
const STATES = ['rate', 'fill', 'nominal', 'caution', 'degraded', 'warning', 'warning-text'];

const INTRO = {
  color: 'Each color as the displays have it, and in the white mode, which is our own. Contrast is measured on the ground of a screen, <code>canvas</code>.',
  size: 'In display px. On a page set for a desk they are drawn at three quarters.',
  space: 'Six distances, named for what they separate.',
  line: 'Four weights of line.',
  shape: 'Corners, cuts and the few fixed sizes.',
  font: 'One family in three weights.',
  motion: 'Every duration, and the one curve that things move on.',
};
const KEY = '<ul class="key"><li><b class="basis measured">Measured</b> read off a photograph</li><li><b class="basis inferred">Inferred</b> visible, but glare made it a judgment</li><li><b class="basis standard">Standard</b> from NASA-STD-3001</li><li><b class="basis ours">Ours</b> nothing shows it</li></ul>';

const drawing = (category, key, token) => {
  const px = Number(token.value);
  if (category === 'size') return `<span class="set" style="font-size:calc(${px}px * .75)">${key === 'fine' || key === 'label' ? 'INCLINATION' : key === 'body' || key === 'heading' ? 'Verify entry is enabled' : key === 'title' ? 'Deorbit Coast' : '393.3'}</span>`;
  if (category === 'space') return `<span class="gap" style="--w:${px}px"></span>`;
  if (category === 'line') return `<span class="rule" style="height:${px}px"></span>`;
  if (category === 'font') return key === 'family' ? '<span class="set">Lato</span>' : `<span class="set" style="font-weight:${token.value};font-size:30px">01:24:51</span>`;
  if (category === 'shape') return key === 'chamfer' ? `<svg class="cut" viewBox="0 0 96 56" aria-hidden="true"><path d="M1 0V55H59L95 19V0"/></svg>` : key === 'control' || key === 'well' ? `<span class="corner" style="border-radius:${px}px"></span>` : `<span class="gap" style="--w:${px}px"></span>`;
  if (category === 'motion') return key === 'ease' ? '<span class="move" style="--t:260ms;--e:var(--spx-motion-ease)"></span>' : `<span class="move" style="--t:${token.value};--e:var(--spx-motion-ease)"></span>`;
  return '';
};

const from = (token) => `<p class="from"><b class="basis ${token.basis}">${title(token.basis)}</b> ${photographs(escape(token.evidence))}</p>`;

/** One category: every value drawn, what it is for, and where it was read. */
export const tokensPage = (tokens, category) => {
  const swatch = (key) => {
    const token = tokens.color[key];
    const isGround = GROUND.includes(key) || KEYS.includes(key) || key === 'text-invert';
    // Words and lines are shown where they stand, on the ground of a screen. A ground is shown as itself.
    const chip = isGround ? '' : key.startsWith('line') ? '<i class="stroke"></i>' : '<i class="dot"></i><b>Aa</b>';
    const mode = (words, value, ground) => `<div><span class="chip${contrast(isGround ? value : ground, tokens.color.canvas.white) < 1.3 ? ' pale' : ''}${contrast(isGround ? value : ground, tokens.color.canvas.value) < 1.3 ? ' deep' : ''}" style="${isGround ? `background:${value}` : `background:${ground};color:${value}`}">${chip}</span><span>${words} ${value}</span>${isGround ? '' : `<span>${contrast(value, ground).toFixed(1)} to 1</span>`}</div>`;
    return `<li class="swatch"><div class="both">${mode(token.white ? 'Dark' : 'Both', token.value, tokens.color.canvas.value)}${token.white ? mode('White', token.white, tokens.color.canvas.white) : ''}</div><div><button class="name" type="button" data-copy="var(--spx-color-${key})">--spx-color-${key}</button><p>${escape(token.use)}</p>${from(token)}</div></li>`;
  };
  const colors = [
    ['Ground', GROUND],
    ['Text', ['text', 'text-soft', 'text-faint', 'text-invert']],
    ['Line', ['line', 'line-soft', 'line-strong']],
    ['State', STATES],
    ['Dash and keys', KEYS],
  ];
  const value = (key, token) => (category === 'font' && key === 'family' ? 'Lato' : category === 'motion' && key === 'ease' ? 'ease out' : token.value);
  const row = ([key, token]) => `<li>${category === 'motion' ? `<button class="draw" type="button" aria-label="Move it with --spx-motion-${key}">${drawing(category, key, token)}</button>` : `<div class="draw">${drawing(category, key, token)}</div>`}<div><button class="name" type="button" data-copy="var(--spx-${category}-${key})">--spx-${category}-${key}</button><p>${escape(token.use)}</p>${from(token)}</div><p class="facts"><span>${escape(value(key, token))}</span></p></li>`;
  const heads = category === 'color' ? colors.map(([words]) => ({ id: words.toLowerCase().replaceAll(' ', '-'), words })) : [];
  return {
    title: title(category),
    description: `Every ${category} token of the flight displays, with its value, its use and the photograph it was read from.`,
    heads,
    body: `<h1>${title(category)}</h1><p class="lead">${INTRO[category]}</p><!-- toc -->${category === 'color' ? colors.map(([words, keys], i) => `<h2 id="${heads[i].id}">${words}</h2><ul class="swatches">${keys.map(swatch).join('')}</ul>`).join('') : `<ul class="tokens ${category}">${Object.entries(tokens[category]).map(row).join('')}</ul>`}`,
  };
};

/** Says how many have another source than a photograph, so the page never claims more than the tokens do. */
const sure = (tokens) => {
  const all = Object.values(tokens).flatMap((group) => Object.values(group));
  const count = (basis) => all.filter((token) => token.basis === basis).length;
  return `Most come from a photograph, ${count('standard')} from a NASA standard, and ${count('ours')} are our own.`;
};
/** What a kind of token looks like, for its card. */
const FACE = {
  color: ({ color }) => `<div class="swatchboard">${['rate', 'nominal', 'caution', 'warning', 'text', 'line-strong', 'raised', 'surface', 'field'].map((key) => `<i style="background:${color[key].value}"></i>`).join('')}</div>`,
  font: () => '<span class="weights"><span>1</span><span>2</span><span>3</span></span>',
  size: ({ size }) => `<span class="sizes">${Object.values(size).sort((a, b) => b.value - a.value).slice(0, 4).map(({ value }) => `<span style="font-size:calc(${value}px * .6)">393</span>`).join('')}</span>`,
  space: ({ space }) => `<span class="gaps">${Object.values(space).sort((a, b) => a.value - b.value).map(({ value }) => `<i style="width:calc(${value}px * 1.6)"></i>`).join('')}</span>`,
  line: ({ line }) => `<span class="rules">${Object.values(line).sort((a, b) => a.value - b.value).map(({ value }) => `<i style="height:${value}px"></i>`).join('')}</span>`,
  shape: () => '<svg class="cut" viewBox="0 0 160 96"><path d="M1 0V95H131L159 67V0"/></svg>',
  motion: () => '<span class="track"><i></i></span>',
};
export const tokensIntroduction = (tokens, { cards, code }) => ({
  heads: [{ id: 'the-seven-kinds', words: 'The seven kinds' }, { id: 'how-sure-we-are', words: 'How sure we are' }, { id: 'use-them', words: 'Use them' }],
  body: `<h1>Tokens</h1><p class="lead">${Object.values(tokens).reduce((sum, group) => sum + Object.keys(group).length, 0)} values, what each is for, and where it was read. ${sure(tokens)}</p><!-- toc -->
<h2 id="the-seven-kinds">The seven kinds</h2>${cards(Object.entries(tokens).map(([key, group]) => ({ href: `tokens/${key}`, title: title(key), words: `${Object.keys(group).length} values`, face: `<div class="face kind spx spx-dark" aria-hidden="true">${FACE[key](tokens)}</div>` })), 'faces')}
<h2 id="how-sure-we-are">How sure we are</h2><p>Each value carries the word for how it was found, here and in <code>tokens.json</code>.</p>${KEY}
<h2 id="use-them">Use them</h2><p>Colors are variables. Lengths are a number times <code>var(--spx-u)</code>, the size of one display px, so a screen scales like a picture. They also come as JSON, TypeScript and a Tailwind theme.</p>${code('.note {\n  color: var(--spx-color-text);\n  background: var(--spx-color-surface);\n  padding: calc(var(--spx-space-inset) * var(--spx-u));\n}', 'css')}${code("import { tokens } from 'spacex-unofficial-design-system/tokens';\n\ntokens.color.rate.value;", 'ts')}`,
});
