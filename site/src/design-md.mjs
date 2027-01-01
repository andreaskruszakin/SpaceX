// The page about DESIGN.md. Its picture is drawn from the file: the values in its head, its stylesheet and its HTML, and nothing of the site's.
// They stand in a shadow tree, where the file's classes and ours can't reach each other.
import { code, escape } from './render.mjs';

/** What the file holds: the values of its head by group, its stylesheet, and the HTML of each part by its heading. */
export const readDesign = (file) => {
  const [, front, body] = file.split(/^---$/m);
  const values = {};
  let group;
  let entry;
  for (const line of front.split('\n')) {
    const [, space, name, value = ''] = line.replace(/ # .*/, '').match(/^( *)([\w-]+):(?: (.*))?$/) ?? [];
    if (!name) continue;
    const plain = value.replace(/^"|"$/g, '');
    if (!space) group = values[name] = plain || {};
    else if (space.length === 2) entry = group[name] = plain || {};
    else entry[name] = plain;
  }
  const blocks = (text, language) => [...text.matchAll(new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)\\n\`\`\`$`, 'gm'))].map(([, found]) => found);
  const parts = body.split('\n## Components\n')[1].split(/^### /m).slice(1);
  return { values, css: blocks(body, 'css').join('\n'), html: Object.fromEntries(parts.map((part) => [part.split('\n')[0], blocks(part, 'html')[0]])) };
};

/** The sheet around the parts. Everything in it is measured in the file's own unit. */
const SHEET = `:host { --spx-u: clamp(0.6px, 0.0894cqi, 0.75px); }
.sheet { display: grid; grid-template-columns: minmax(0, 1fr); gap: calc(72 * var(--spx-u)); padding: min(calc(56 * var(--spx-u)), 6cqi); }
.sheet .spx-alert svg { animation: none; }
.sheet small { display: block; font-size: 12px; line-height: 1.4; color: var(--spx-color-text-soft); }
.two { display: grid; grid-template-columns: minmax(0, 1fr); gap: calc(72 * var(--spx-u)) calc(80 * var(--spx-u)); align-items: center; }
.colors { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 8px; }
.colors i { display: block; height: 56px; margin-bottom: 8px; border-radius: 3px; background: var(--c); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.14); }
.colors b, .shapes b { display: block; font-size: 12px; font-weight: 400; line-height: 1.4; }
.type { display: grid; gap: calc(20 * var(--spx-u)); }
.type > div { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; white-space: nowrap; }
.shapes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 28px 20px; }
.shapes > :first-child { grid-column: span 2; }
.shapes i { display: block; margin-bottom: 10px; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: calc(24 * var(--spx-u)) calc(40 * var(--spx-u)); }
.stack { display: grid; gap: calc(8 * var(--spx-u)); }
.dials { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: calc(40 * var(--spx-u)); }
.bar { overflow: hidden; }
/* The whole bar, or on a phone its places alone: the words in it would be 2 px high. */
.bar .spx-bar { --spx-u: max(0.36px, (100cqi - 84px) / 1920); position: static; }
@container (max-width: 699.98px) { .bar .spx-readout, .bar .next, .bar time { display: none !important; } }
@container (min-width: 480px) { .colors { grid-template-columns: repeat(6, 1fr); } }
@container (min-width: 700px) { .two { grid-template-columns: repeat(2, minmax(0, 1fr)); } .colors { grid-template-columns: repeat(8, 1fr); } }
@container (min-width: 960px) { .colors { grid-template-columns: repeat(12, 1fr); } }`;

const SAMPLES = { display: '100', readout: '393.3km', title: 'Trunk Jettison', heading: 'Deorbit Preparation', body: '30° sustained attitude error', label: 'Inertial velocity', fine: 'Pointing mode' };

/** The file as one picture: its colors, its type, its shapes and its parts. */
const specimen = ({ values, css, html }) => {
  const { colors, typography, rounded, spacing } = values;
  const u = (length) => `calc(${parseFloat(length)} * var(--spx-u))`;
  const type = ([name, { fontSize, fontWeight, lineHeight, letterSpacing }]) =>
    `<div><span style="font-size:${u(fontSize)};font-weight:${fontWeight};line-height:${lineHeight}${letterSpacing ? `;letter-spacing:${letterSpacing};text-transform:uppercase` : ''}">${SAMPLES[name]}</span><small>${name} ${fontSize}</small></div>`;
  const shape = (style, name, px) => `<div><i style="${style}"></i><b>${name}</b><small>${px}</small></div>`;
  const line = 'background:var(--spx-color-line-strong);';
  const cut = u(spacing.chamfer);
  const shapes = [
    shape(`height:${u('96px')};${line}clip-path:polygon(0 0,100% 0,100% calc(100% - ${cut}),calc(100% - ${cut}) 100%,${cut} 100%,0 calc(100% - ${cut}))`, 'chamfer', spacing.chamfer),
    shape(`height:${u(spacing.target)};width:${u(spacing.target)};border:${u(spacing['line-control'])} solid var(--spx-color-line);border-radius:${u(rounded.control)}`, 'target', spacing.target),
    ...['line-control', 'line-frame', 'line-active'].map((name) => shape(`height:${spacing[name]};${line}`, name, spacing[name])),
  ];
  return `<template shadowrootmode="open"><style>${css.replace(':root', ':host')}\n${SHEET}</style><div class="spx sheet">
<div class="colors">${Object.entries(colors).map(([name, hex]) => `<div><i style="--c:${hex}"></i><b>${name}</b><small>${hex}</small></div>`).join('')}</div>
<div class="two"><div class="type">${Object.entries(typography).map(type).join('')}</div><div class="shapes">${shapes.join('')}</div></div>
<div class="two"><div class="row">${html.Readout}</div><div class="dials">${html['Gauge and level']}</div></div>
<div class="two">${html.Panel}<div class="stack">${html.Alert}</div></div>
<div class="row">${html['Button and command']}</div>
<div class="bar">${html.Bar}</div>
</div></template>`;
};

/** `photo` is the picture of a screen that an agent built from the file, without its ending. */
export const designPage = (file, { base, site, photo }) => {
  const design = readDesign(file);
  return {
    heads: [{ id: 'what-is-in-it', words: 'What is in it' }],
    body: `<h1>DESIGN.md</h1><p class="lead">The look in one file, for an agent that doesn't have the package.</p>
<p class="acts"><button class="button first" type="button" data-copy-file="${base}/DESIGN.md">Copy the file</button><a class="button" href="${base}/DESIGN.md" download>Download</a></p>
${code(`curl -O ${site}${base}/DESIGN.md`, 'sh')}
<figure class="figure built"><img src="${base}/${photo}.webp" srcset="${base}/${photo}-phone.webp 900w, ${base}/${photo}.webp 1920w" sizes="(max-width: 1100px) 100vw, 1082px" width="1920" height="1080" fetchpriority="high" alt="${escape('A status screen for a greenhouse in the look of the flight displays: three bays drawn with their plants, vents and air temperature, and a yellow alert for the humidity in the third')}"><figcaption>An agent built this greenhouse from the file alone.</figcaption></figure>
<!-- toc --><h2 id="what-is-in-it">What is in it</h2><div class="specimen" role="img" aria-label="${escape(`${Object.keys(design.values.colors).length} colors, ${Object.keys(design.values.typography).length} sizes of type, the shapes, and the parts: readouts, a gauge, a level, a panel, alerts, buttons, keys and the bar`)}"><div inert>${specimen(design)}</div></div>`,
  };
};
