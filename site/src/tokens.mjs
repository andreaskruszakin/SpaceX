// The tokens page: every value drawn, with what it was read from.
import { escape } from './render.mjs';

const title = (word) => word[0].toUpperCase() + word.slice(1);
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

/** The names of photographs lead to the photographs, on the site of the person who made them. */
const frames = (text) => escape(text)
  .replace(/\b(discovery\d+|ui1)\b/g, '<a href="https://shanemielke.com/img/projects/spacex/crew-dragon-displays/$1.jpg">$1</a>')
  .replace(/\b(jsc\d+e\d+)\b/g, '<a href="https://images.nasa.gov/details/$1">$1</a>');

const GROUND = ['void', 'canvas', 'well', 'bar', 'surface', 'field', 'raised'];
const KEYS = ['bezel', 'bezel-edge', 'key', 'legend', 'guard'];
const STATES = ['rate', 'nominal', 'caution', 'degraded', 'warning', 'warning-text'];

const INTRO = {
  color: 'Contrast is measured on the ground of a screen, <code>canvas</code>.',
  size: 'In display px. On a page set for a desk they are drawn at three quarters.',
  space: 'Six distances, named for what they separate.',
  line: 'Four weights of line.',
  shape: 'Corners, cuts and the few fixed sizes.',
  font: 'One family in three weights.',
  motion: 'Press a square to see it move.',
};

const drawing = (category, key, token) => {
  const px = Number(token.value);
  if (category === 'size') return `<span class="set" style="font-size:calc(${px}px * .75)">${key === 'fine' || key === 'label' ? 'INCLINATION' : key === 'body' || key === 'heading' ? 'Verify entry is enabled' : key === 'title' ? 'Deorbit Coast' : '393.3'}</span>`;
  if (category === 'space') return `<span class="gap" style="--w:${px}px"></span>`;
  if (category === 'line') return `<span class="rule" style="height:${px}px"></span>`;
  if (category === 'font') return key === 'family' ? '<span class="set">Lato</span>' : `<span class="set" style="font-weight:${token.value};font-size:30px">01:24:51</span>`;
  if (category === 'shape') return key === 'chamfer' ? `<svg class="cut" viewBox="0 0 96 56" aria-hidden="true"><path d="M1 0V55H59L95 19V0"/></svg>` : key === 'control' || key === 'well' ? `<span class="corner" style="border-radius:${px}px"></span>` : `<span class="gap" style="--w:${px}px"></span>`;
  if (category === 'motion') return key === 'ease' ? '<span class="move" style="--t:260ms;--e:var(--qd-motion-ease)"></span>' : `<span class="move" style="--t:${token.value};--e:var(--qd-motion-ease)"></span>`;
  return '';
};

export const tokensPage = (tokens) => {
  const swatch = (key) => {
    const token = tokens.color[key];
    const ratio = contrast(token.value, tokens.color.canvas.value);
    const isGround = GROUND.includes(key) || KEYS.includes(key) || key === 'text-invert';
    // Words and lines are shown where they stand, on the ground of a screen. A ground is shown as itself.
    const chip = isGround ? '' : key.startsWith('line') ? '<i class="stroke"></i>' : '<i class="dot"></i><b>Aa</b>';
    return `<li class="swatch"><span class="chip" style="${isGround ? `background:${token.value}` : `background:${tokens.color.canvas.value};color:${token.value}`}">${chip}</span><div><button class="name" type="button" data-copy="var(--qd-color-${key})">--qd-color-${key}</button><p>${escape(token.use)}</p><p class="from"><b class="basis ${token.basis}">${title(token.basis)}</b> ${frames(token.evidence)}</p></div><p class="facts"><span>${token.value}</span>${isGround ? '' : `<span>${ratio.toFixed(1)} to 1</span>`}</p></li>`;
  };
  const colors = [
    ['Ground', GROUND],
    ['Text', ['text', 'text-soft', 'text-faint', 'text-invert']],
    ['Line', ['line', 'line-soft', 'line-strong']],
    ['State', STATES],
    ['Dash and keys', KEYS],
  ];
  const rows = (category) => `<ul class="tokens ${category}">${Object.entries(tokens[category]).map(([key, token]) => `<li>${category === 'motion' ? `<button class="draw" type="button" aria-label="Move it with --qd-motion-${key}">${drawing(category, key, token)}</button>` : `<div class="draw">${drawing(category, key, token)}</div>`}<div><button class="name" type="button" data-copy="var(--qd-${category}-${key})">--qd-${category}-${key}</button><p>${escape(token.use)}</p><p class="from"><b class="basis ${token.basis}">${title(token.basis)}</b> ${frames(token.evidence)}</p></div><p class="facts"><span>${escape(category === 'font' && key === 'family' ? 'Lato' : category === 'motion' && key === 'ease' ? 'ease out' : token.value)}</span></p></li>`).join('')}</ul>`;
  const heads = ['color', 'size', 'space', 'line', 'shape', 'font', 'motion'].map((id) => ({ id, words: title(id) }));
  return {
    heads,
    body: `<h1>Tokens</h1><p class="lead">Every value, what it is for and which photograph it was read from. Press a name to copy it.</p>
<ul class="key"><li><b class="basis measured">Measured</b> read off a photograph</li><li><b class="basis inferred">Inferred</b> visible, but glare made it a judgement</li><li><b class="basis standard">Standard</b> from NASA-STD-3001</li><li><b class="basis ours">Ours</b> nothing shows it</li></ul>
${heads.map(({ id, words }) => `<h2 id="${id}">${words}</h2><p>${INTRO[id]}</p>${id === 'color' ? colors.map(([name, keys]) => `<h3>${name}</h3><ul class="swatches">${keys.map(swatch).join('')}</ul>`).join('') : rows(id)}`).join('')}`,
  };
};
