// The vehicles: all of them side by side at one scale, and a page for each with the model to turn, its sizes and the code for it.
import { code, escape } from './code.mjs';

/** `views` are the ways a page can show it, each the attributes of `spx-model`. The first is how the page opens, and its still is a file. `fit` is
 *  how many meters the height of its box stands for at the usual pose, and `under` how many of those are below its foot. */
export const VEHICLES = [
  {
    name: 'dragon', title: 'Dragon', height: 8.1, fit: 9.28, under: 1,
    lead: 'The spacecraft these displays fly in. It takes a crew to the space station and brings it home under parachutes.',
    facts: ['Height with the trunk', 'Width of the capsule', 'Escape engines', 'Small thrusters'],
    views: [
      ['Standing', { yaw: -30, pitch: 14 }],
      ['Nose open', { yaw: -40, pitch: 26, nose: 1 }],
      ['Capsule alone', { yaw: -30, pitch: 14, capsule: '' }],
      ['From below', { yaw: 30, pitch: -35, roll: 16 }],
    ],
  },
  {
    name: 'falcon-9', title: 'Falcon 9', height: 70, fit: 73.89, under: 2.56,
    lead: 'The rocket under Dragon. Its first stage comes back, lands on four legs and flies again.',
    facts: ['Height with the fairing', 'Width of both stages', 'First stage engines', 'Grid fins and legs'],
    views: [
      ['From below', { yaw: 30, pitch: -38, roll: 24 }],
      ['Standing', {}],
      ['Legs out', { yaw: 30, pitch: -55, roll: 16, payload: 'none', legs: 1, fins: 1 }],
      ['With Dragon', { yaw: 20, pitch: 40, roll: -20, payload: 'dragon' }],
    ],
  },
  {
    name: 'super-heavy', title: 'Super Heavy', height: 72.3, fit: 79.84, under: 5.43,
    lead: 'The booster under Starship. It has 33 engines, and is built to be caught by its launch tower.',
    facts: ['Height', 'Width', 'Engines', 'Grid fins'],
    views: [
      ['Engines', { yaw: 30, pitch: -72 }],
      ['Standing', {}],
      ['Leaning', { yaw: 30, pitch: -45, roll: 20 }],
      ['From above', { yaw: 30, pitch: 40, roll: -16 }],
    ],
  },
  {
    name: 'starship', title: 'Starship', height: 52.1, fit: 58.62, under: 4.77,
    lead: 'The ship on top of Super Heavy, in steel on one side and in black tiles on the side that meets the air.',
    facts: ['Height', 'Width', 'Engines', 'Height on Super Heavy'],
    views: [
      ['Steel side', { yaw: 30, pitch: -35, roll: 24 }],
      ['Tiled side', { yaw: 120, pitch: -20, roll: -30 }],
      ['Flaps folded', { yaw: -42, pitch: 14, flaps: 0 }],
      ['On Super Heavy', { name: 'starship-stack', yaw: 30, pitch: -45, roll: 20 }],
    ],
  },
];
const STACK = { name: 'starship-stack', at: 'starship', title: 'Starship on Super Heavy', height: 124.4, fit: 133.73, under: 6.47 };

export const attributes = (values) => Object.entries(values).map(([key, value]) => (value === '' ? ` ${key}` : ` ${key}="${value}"`)).join('');
/** The stills the pages open with: a file, and the model on it. `scripts/stills.mjs` draws them. */
export const STILLS = VEHICLES.map(({ name, views: [[, view]] }) => [`${name}-3d-model`, `name="${name}"${attributes(view)}`]);

/** The still stands where the model will, in the reader's own light or dark. */
const still = (file, alt, more = '') => `<picture><source media="(prefers-color-scheme: dark)" srcset="${file}-dark.webp"><img src="${file}-white.webp" alt="${escape(alt)}"${more}></picture>`;

/** All of them on one line, with a rule across every 25 meters. */
export const lineUp = (base) => {
  const all = [...VEHICLES, STACK];
  return `<div class="line-up"><div><ul>${all.map(({ name, at = name, title, height, fit, under }) => `<li style="--fit:${fit};--under:${under}"><a href="${base}/vehicles/${at}/"><b>${title}</b><span>${height} m</span></a><div aria-hidden="true"><spx-model name="${name}">${still(`${base}/dist/models/${name}`, '', ' loading="lazy"')}</spx-model></div></li>`).join('')}</ul><div class="meters" aria-hidden="true">${[0, 25, 50, 75, 100, 125].map((at) => `<i style="--at:${at}">${at || ''}${at === 125 ? ' m' : ''}</i>`).join('')}</div></div></div>`;
};

/** The first number of a size in docs/VEHICLES.md, and its unit. The whole line stands in the table further down. */
const figure = (markdown, title, what) => {
  const [, size] = markdown.match(new RegExp(`^\\| ${what} \\| ([^|]+) \\|`, 'm')) ?? [];
  const [, number, unit = ''] = size?.match(/^([\d.]+)( m\b)?/) ?? [];
  if (!number) throw new Error(`docs/VEHICLES.md has no number for "${what}" of ${title}`);
  return `<div><dt>${what}</dt><dd>${number}${unit && '<small> m</small>'}</dd></div>`;
};
export const snippet = (values) => `<spx-model${attributes(values)} turnable></spx-model>`;

/** The top of a vehicle's page. */
export const hero = ({ name, title, lead, facts, views }, { base, sizes }) => {
  const all = views.map(([words, view]) => [words, { name, ...view }]);
  const [, first] = all[0];
  return `<div class="portrait" data-vehicle>
<div class="portrait-words"><h1>${title}</h1><p class="lead">${lead}</p><dl class="figures">${facts.map((what) => figure(sizes, title, what)).join('')}</dl></div>
<div class="portrait-model"><spx-model${attributes(first)} turnable>${still(`${base}/photos/vehicles/${name}-3d-model`, `${title} in three dimensions`, ' fetchpriority="high"')}</spx-model></div>
<div class="pick" role="group" aria-label="View">${all.map(([words, view], i) => `<button type="button" aria-pressed="${i === 0}" data-view='${escape(JSON.stringify(view)).replaceAll("'", '&#39;')}'>${words}</button>`).join('')}</div>
${code(snippet(first), 'html')}
</div>`;
};
