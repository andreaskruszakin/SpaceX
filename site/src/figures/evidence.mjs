// What was measured, with the measure drawn on it. Every number here comes from docs/EVIDENCE.md or from the element itself.
import { readFileSync } from 'node:fs';
import { arc, polar } from '../../../dist/flight/geometry.js';
import { FOCAL, project } from '../../../dist/flight/projection.js';
import { drawing } from './parts.mjs';

const example = (name) => readFileSync(new URL(`../../../examples/${name}.html`, import.meta.url), 'utf8');
const n = (value) => Number(value.toFixed(1));
const RAD = Math.PI / 180;

/** The color of every measure on a dark stage. */
const INK = 'var(--spx-color-caution)';
/** A line between two points with a small bar at each end. */
const span = ([x0, y0], [x1, y1], bar = 9) => {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const [a, b] = [(-(y1 - y0) / long) * bar, ((x1 - x0) / long) * bar];
  return `<path d="M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}M${n(x0 - a)} ${n(y0 - b)}L${n(x0 + a)} ${n(y0 + b)}M${n(x1 - a)} ${n(y1 - b)}L${n(x1 + a)} ${n(y1 + b)}"/>`;
};
const word = (x, y, text, anchor = 'middle') => `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}">${text}</text>`;

/** Elements with their measures drawn over them. `w` and `h` are the box in display px, which shrinks with the page, and `x` and `y` are where
 *  the box starts on a larger element. `marks` are drawn in the element's own px, with words of `size`. */
const sheet = (html, marks, { w, h, x = 0, y = 0, most = 1, size = w / 26, alt, style = '' }) =>
  `<figure class="figure" role="img" aria-label="${alt}" style="container-type:inline-size;${style}"><div class="stage spx spx-dark" style="min-height:0;height:100%;padding:0" inert><div style="position:relative;flex:none;width:calc(${w} * var(--spx-u));height:calc(${h} * var(--spx-u));overflow:hidden;--spx-type-floor:0px;--spx-u:min(${most}px, calc(100cqi / ${w}))"><div style="position:absolute;left:calc(${-x} * var(--spx-u));top:calc(${-y} * var(--spx-u));width:max-content">${html}</div><svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><g fill="none" stroke="${INK}" stroke-width="${n(w / 420)}">${marks.lines ?? ''}</g><g fill="${INK}" stroke="var(--spx-color-canvas)" stroke-width="${n(size / 4)}" stroke-linejoin="round" paint-order="stroke" font-family="var(--spx-font-family)" font-size="${n(size)}" font-weight="700">${marks.words ?? ''}</g></svg></div></div></figure>`;

/** Two figures side by side, and one under the other on a phone. */
const pair = (...figures) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:8px;margin:16px 0 24px">${figures.join('')}</div>`;
const INSIDE = 'margin:0;';
/** A drawing on the light panel, for one half of a pair: 4 to 3, like the stage beside it. */
const plan = (svg, alt) => drawing(`<svg viewBox="0 0 520 390" style="font-size:19px" aria-hidden="true">${svg}</svg>`, { alt }).replace('class="figure drawn"', 'class="figure drawn" style="margin:0;padding:0"');
const thin = (d, more = '') => `<path fill="none" stroke="var(--soft)" stroke-width="1.5" d="${d}" ${more}/>`;
const bold = (d, more = '') => `<path fill="none" stroke="var(--accent)" stroke-width="2.5" d="${d}" ${more}/>`;

// The Forward View, at the attitude of discovery9.
const MID = [640, 480];
const from = ([x, y]) => [MID[0] + x, MID[1] + y];
const yawed = (degrees, down = 0) => from(project(degrees, 0, 4.3).map((v, i) => v + (i ? down : 0)));
const ringed = (r, degrees) => polar(...MID, r, degrees);
const rim = (() => {
  const [x, y] = project(12, 14, 4.3);
  return ringed(338, Math.atan2(x, -y) / RAD);
})();
const forward = sheet(
  `<spx-forward-view pitch="5.9" yaw="-48" roll="4.3" pitch-error="-1" yaw-error="8" roll-error="-0.6" pitch-rate="-7.6" yaw-rate="123.4" roll-rate="-6.2" caution-rate="200" target-right="12" target-up="14"></spx-forward-view>`,
  {
    lines: `${span(yawed(-12, 52), yawed(-16, 52))}${span(MID, rim, 0)}<path d="${arc(...MID, 318, 158.1, 171.8)}"/>`,
    words: `${word(...yawed(-14, 100), '4°')}${word(...ringed(172, 62), '338 px')}${word(...ringed(356, 161), '13.7° at 123.4°/m', 'start')}`,
  },
  { w: 1280, h: 760, y: 100, size: 32, alt: 'The Forward View with three measures on it: 4° between two figures, 338 px from the center to the blue ring, and an arc of 13.7° for a rate of 123.4° a minute' },
);

// The same view from above: the camera, and the display it looks through.
const EYE_AT = [46, 195];
const PX = 380 / FOCAL;
const plane = EYE_AT[0] + FOCAL * PX;
const camera = plan(
  [
    thin([-20, -16, -12, -8, -4, 0, 4, 8, 12, 16, 20].map((a) => `M${EYE_AT.join(' ')}L${plane} ${n(EYE_AT[1] + FOCAL * PX * Math.tan(a * RAD))}`).join(''), 'opacity=".45"'),
    thin([-1, 1].map((side) => `M${EYE_AT.join(' ')}L${plane} ${n(EYE_AT[1] + side * 640 * PX)}`).join('')),
    `<path fill="none" stroke="var(--ink)" stroke-width="4" d="M${plane} ${n(EYE_AT[1] - 640 * PX)}V${n(EYE_AT[1] + 640 * PX)}"/>`,
    `<path fill="none" stroke="var(--accent)" stroke-width="8" d="M${plane} ${n(EYE_AT[1] - 300 * PX)}V${n(EYE_AT[1] + 300 * PX)}"/>`,
    `<circle cx="${EYE_AT[0]}" cy="${EYE_AT[1]}" r="6"/>`,
    bold(arc(...EYE_AT, 110, 90 - 21.2, 90 + 21.2)),
    thin(`M${EYE_AT[0]} 366H${plane}M${EYE_AT[0]} 358v16M${plane} 358v16`),
    `<rect x="186" y="352" width="100" height="28" fill="var(--panel)"/>`,
    word(236, 373, '1650 px'), word(EYE_AT[0] + 92, EYE_AT[1] - 52, '42°'), word(plane + 12, EYE_AT[1] + 6, 'Ring', 'start'), word(plane - 4, 28, 'Display'), word(EYE_AT[0], EYE_AT[1] + 34, 'Camera'),
  ].join(''),
  'A camera seen from above, 1650 px from the display. It sees 42° across, and the ring is in the middle',
);
const ball = sheet(
  '<spx-attitude-ball></spx-attitude-ball>',
  { lines: '<path d="M-2 128H30M226 128H258"/>', words: word(-6, 133, 'Pole', 'end') + word(262, 133, 'Pole', 'start') },
  { w: 364, h: 273, x: -54, y: -8.5, size: 15, alt: 'The attitude ball, with its poles at the sides', style: INSIDE },
);

// A docking. The port is 1.48 m across, and the camera there has twice the focal length.
const port = (range, marks, more = '') => {
  const half = (FOCAL * 2 * 0.74) / range;
  const y = Math.min(half + 50, 380);
  return sheet(
    `<spx-forward-view zoom="2" range="${range}"${more} target-right="0.1" target-up="0.3"><spx-docking-camera slot="camera" range="${range}"${marks}></spx-docking-camera></spx-forward-view>`,
    { lines: span(from([-half, y]), from([half, y]), 16), words: `${word(640, 480 + y + 56, '1.48 m')}${word(48, 86, `${range} m away`, 'start')}` },
    { w: 1280, h: 960, size: 46, alt: `The docking port ${range} m away. Its ring is 1.48 m across`, style: INSIDE },
  );
};

// A launch, at the moment of crew2_2.
const ascent = sheet(
  `<div style="margin-left:calc(30 * var(--spx-u))">${example('ascent').match(/<spx-forward-view[\s\S]*?<\/spx-forward-view>/)[0]}</div>`,
  {
    lines: span([30, 662], [100, 662]) + span([204, 58], [318, 58], 0),
    words: word(114, 672, '70 px', 'start') + word(328, 69, '3.35 g', 'start') + word(1030, 730, '9 engines', 'end'),
  },
  { w: 1340, h: 960, size: 32, alt: 'The Forward View during a launch: a waist 70 px deep with a tape on each side, nine engines and a target at 3.35 g' },
);

// The hooks, and the two signs on a tile.
const hook = (r, i) => polar(0, 0, r, i * 30);
const hooks = sheet(
  `<div style="padding:calc(40 * var(--spx-u)) calc(32 * var(--spx-u))"><spx-docking-hooks engaged="h2 h3 h6 h7 h10 h11 latches umbilicals" style="max-width:none"></spx-docking-hooks></div>`,
  { lines: `<g transform="translate(350 256)"><path d="M0 0L${hook(165, 1).map(n).join(' ')}M0 0L${hook(165, 2).map(n).join(' ')}"/><path d="${arc(0, 0, 84, 30, 60)}"/></g>`, words: word(434, 180, '30°') },
  { w: 700, h: 512, size: 30, alt: 'Twelve hooks on a ring, 30° apart. Six of them are closed', style: INSIDE },
);
const signs = sheet(
  ['', ' state="yes"'].map((state, i) => `<spx-state-tile${state} style="position:absolute;gap:0;left:calc(${23 + i * 74} * var(--spx-u));top:calc(28 * var(--spx-u))"></spx-state-tile>`).join(''),
  { words: word(45, 92, 'No') + word(119, 92, 'Yes') },
  { w: 164, h: 120, most: 4, size: 9, alt: 'A ring means no and a square means yes', style: INSIDE },
);

// The pipes.
const pipes = sheet(
  `<div style="padding-left:calc(160 * var(--spx-u))">${example('propulsion').match(/<spx-schematic[\s\S]*?<\/spx-schematic>/)[0]}</div>`,
  { lines: '<path stroke-dasharray="14 10" d="M30 422.5H1090"/>', words: '' },
  { w: 1120, h: 845, alt: 'The pipes of the propulsion screen. The lower half mirrors the upper one', style: INSIDE },
);
const tank = sheet(
  '<spx-schematic label="A tank" width="200" height="150"><spx-tank value="1" x="100" y="75" label="Tank" level="94"></spx-tank></spx-schematic>',
  { lines: span([88, 36], [112, 36], 4), words: word(100, 28, '24 px') },
  { w: 200, h: 151, most: 4, size: 10, alt: 'A tank is two brackets with a gap of 24 px between them', style: INSIDE },
);

// The Earth.
const R = 62;
const AT = [122, 195];
const eye = AT[0] + 3.6 * R;
const touch = Math.acos(1 / 3.6) / RAD;
const space = plan(
  [
    `<circle cx="${AT[0]}" cy="${AT[1]}" r="${R}" fill="var(--line)"/>`,
    `<circle cx="${AT[0]}" cy="${AT[1]}" r="${n(R * 1.067)}" fill="none" stroke="var(--accent)" stroke-width="2"/>`,
    thin([-1, 1].map((side) => `M${n(eye)} ${AT[1]}L${n(AT[0] + R * Math.cos(touch * RAD))} ${n(AT[1] + side * R * Math.sin(touch * RAD))}`).join('')),
    `<circle cx="${n(eye)}" cy="${AT[1]}" r="6"/>`,
    thin(`M${AT[0]} 318H${n(eye)}M${AT[0]} 310v16M${n(eye)} 310v16`),
    thin(`M${AT[0]} ${n(AT[1] - R * 1.067)}V92H150`),
    word(AT[0] + 1.8 * R, 350, '3.6 Earth radii'), word(n(eye), AT[1] + 36, 'Camera'), word(158, 98, 'Orbit, 427 km up', 'start'),
  ].join(''),
  'The camera stands 3.6 Earth radii from the center of the Earth. The orbit is 427 km up',
);
const ORBIT = example('orbit').match(/<spx-globe[\s\S]*?<\/spx-globe>/)[0].replace(' turnable', '').replace(/ places='[^']*'/, '').replace(/ events='[^']*'/, '');
const fills = (w, h, html) => `<div style="width:calc(${w} * var(--spx-u));height:calc(${h} * var(--spx-u))">${html}</div>`;
const lean = (r) => polar(592, 444, r, -13.9);
const globe = sheet(
  fills(1184, 888, ORBIT),
  { lines: `<path d="M592 444V26"/><path d="M${lean(-418).map(n).join(' ')}L${lean(418).map(n).join(' ')}"/><path d="${arc(592, 444, 404, -13.9, 0)}"/>`, words: word(468, 50, '13.9°', 'end') },
  { w: 1184, h: 888, size: 40, alt: 'The Earth with its axis turned by 13.9°, and the orbit round it', style: INSIDE },
);
const MAP = example('map').match(/<spx-globe[\s\S]*?<\/spx-globe>/)[0].replace(' turnable pad', '').replace(/ places='[^']*'/, '').replace(/ events='[^']*'/, '');
const down = (latitude) => 444 - (latitude + 0.4) * 4.6;
const flat = sheet(
  fills(1656, 888, MAP),
  {
    lines: `<path opacity=".7" stroke-dasharray="10 8" d="M0 ${n(down(0))}H1656M0 ${n(down(52))}H1656"/>${span([1500, down(0)], [1500, down(52)])}${span([560, 720], [698, 720])}`,
    words: `${word(1484, 340, '52°', 'end')}${word(629, 696, '30° is 138 px')}`,
  },
  { w: 1656, h: 888, size: 36, alt: 'The flat map at 4.6 px to a degree. The path reaches 52° from the equator' },
);

// The vehicle screen: one gauge, and the craft with the outline it was fitted to.
const around = (value) => -140 + (280 * value) / 33;
const gauge = sheet(
  `<div style="padding:calc(52 * var(--spx-u)) calc(85 * var(--spx-u))"><spx-gauge label="Cabin temp" value="24" unit="°C" max="33" warning-low="6" caution-low="18" caution-high="27" warning-high="30"></spx-gauge></div>`,
  {
    lines: `<path d="${arc(183, 150, 104, -140, 140)}"/>`,
    words: [6, 18, 27, 30].map((value) => { const [x, y] = polar(183, 150, 119, around(value)); return word(x, y + 5, value); }).join('') + word(183, 262, '280°'),
  },
  { w: 366, h: 274, size: 15, alt: 'A gauge that runs through 280°, with limits at 6, 18, 27 and 30', style: INSIDE },
);
const vehicle = example('vehicle');
const craft = sheet(
  `<div style="position:relative;width:calc(640 * var(--spx-u));height:calc(640 * var(--spx-u));margin-left:calc(107 * var(--spx-u))">${vehicle.match(/<spx-model[\s\S]*?<\/spx-model>/)[0].replace(' turnable', ' style="position:absolute;inset:0;width:100%;height:100%"')}</div>`,
  { lines: `<path transform="translate(-531.5 -242.5)" d="${vehicle.match(/<clipPath id="capsule"><path d="([^"]+)"/)[1]}"/>`, words: '' },
  { w: 854, h: 640, alt: 'The model of the craft with the outline it was fitted to', style: INSIDE },
);

// How a photograph was read: the bend of its lens, the sizes of type and the typefaces.
/** Where the lens put a point, with the distance from the middle counted in half widths of the picture. */
const bent = ([x, y]) => {
  const far = Math.hypot(x, y);
  let [low, high] = [0, far];
  for (let i = 0; i < 30; i++) {
    const r = (low + high) / 2;
    if (r * (1 + 0.358 * r * r + 0.265 * r ** 4) < far) low = r;
    else high = r;
  }
  return far ? [(x * low) / far, (y * low) / far] : [0, 0];
};
const grid = (place, scale, says) => {
  const line = (at) => Array.from({ length: 25 }, (_, i) => place(at(i / 12 - 1)).map((v, side) => n([260, 168][side] + v * scale)).join(' ')).join('L');
  const lines = (every) => every.flatMap((k) => [line((t) => [t * 1.5, k * 0.85]), line((t) => [k * 1.5, t * 0.85])]).map((points) => `M${points}`).join('');
  return plan(thin(lines([-0.5, 0, 0.5]), 'opacity=".6"') + bold(lines([-1, 1])) + word(260, 358, says), says);
};
/** A drawing across the page whose words stay the size of the text round it. */
const strip = (w, h, svg, alt) => drawing(`<svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px;margin-inline:auto;font-size:18px" aria-hidden="true">${svg}</svg>`, { alt });
const SIZES = [72, 40, 32, 24, 20, 16, 11];
const sizes = strip(520, 84, `<g>${SIZES.map((size, i) => `<text x="${n(SIZES.slice(0, i).reduce((sum, one) => sum + one * 1.16 + 30, 20))}" y="70" font-size="${size}">${size}</text>`).join('')}</g>`, 'Seven sizes of type, from 72 px to 11 px');
const FACES = [['Lato', 0.83], ['Nunito Sans', 0.81], ['Open Sans', 0.73], ['Raleway', 0.64]];
const faces = strip(520, 152, FACES.map(([name, score], i) => `<text x="0" y="${24 + i * 38}">${name}</text><rect x="120" y="${10 + i * 38}" width="${n(score * 400)}" height="18" rx="2" fill="${i ? 'var(--edge)' : 'var(--accent)'}"/><text x="${n(130 + score * 400)}" y="${24 + i * 38}">${score}</text>`).join(''), 'How far four typefaces overlap the letters in the photographs: Lato 0.83, Nunito Sans 0.81, Open Sans 0.73, Raleway 0.64');

// One ground in twelve photographs, beside ours.
const TWELVE = [['training2', '#03249e'], ['demo1_3', '#4530b6'], ['ui2', '#2021a8'], ['crew2_1', '#6687ee'], ['demo1_2', '#7876c3'], ['inspiration4_2', '#021737'], ['ui1', '#5f668c'], ['discovery7', '#5d6c8a'], ['discovery1', '#313852'], ['crew2_2', '#414158'], ['inspiration4_1', '#45485b'], ['crew3_1', '#919199']];
const OURS = JSON.parse(readFileSync(new URL('../../../dist/meta.json', import.meta.url), 'utf8')).tokens.color.canvas.value;
const swatch = (color, name, style = '') => `<div style="display:grid;grid-template-rows:1fr auto;gap:6px;min-width:0"><i style="display:block;min-height:72px;border-radius:var(--round);background:${color}"></i><span style="font-size:0.875rem;line-height:1.4;overflow-wrap:anywhere${style}">${name}<br>${color}</span></div>`;
const grounds = `<figure class="figure" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:16px">${swatch(OURS, 'Ours')}<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:16px 8px">${TWELVE.map(([name, color]) => swatch(color, `<a href="https://shanemielke.com/img/projects/spacex/crew-dragon-displays/${name}.jpg">${name}</a>`)).join('')}</div></figure>`;

// What an engineer said, at work: a view that reads over white and over black, and the smallest thing to press.
const readable = sheet(
  '<spx-forward-view pitch="5.9" yaw="-48" roll="4.3" pitch-error="-1" yaw-error="8" roll-error="-0.6" pitch-rate="-7.6" yaw-rate="23.4" roll-rate="-6.2"><div slot="camera" style="background:linear-gradient(90deg,#fff 50%,#000 50%)"></div></spx-forward-view>',
  {},
  { w: 1280, h: 960, alt: 'The Forward View over a picture that is half white and half black. Every number in the ring can be read', style: INSIDE },
);
const press = sheet(
  '<spx-schematic label="A valve" width="160" height="120"><spx-pipe points="0,60 58,60; 102,60 160,60"></spx-pipe><spx-fitting value="valve" x="80" y="60" state="open" label="Valve"></spx-fitting></spx-schematic>',
  { lines: `<path stroke-dasharray="3 2" stroke-width=".5" d="M50 30H110V90H50Z"/>${span([118, 30], [118, 90], 3)}`, words: word(124, 52, '60 px', 'start') },
  { w: 160, h: 120, most: 4, size: 8, alt: 'The part of a valve that can be pressed is 60 px square', style: INSIDE },
);

// Four parts that no photograph shows.
const tile = (html, says) => sheet(
  `<div style="display:grid;place-items:center;width:calc(300 * var(--spx-u));height:calc(300 * var(--spx-u))">${html}</div>`,
  { words: `<g fill="var(--spx-color-text)">${word(150, 326, says)}</g>` },
  { w: 300, h: 352, size: 22, alt: says, style: INSIDE },
);
const unseen = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:16px 0 24px">${[
  tile('<spx-docking-ring state="latched" hooks="12"></spx-docking-ring>', 'Ring latched'),
  tile('<spx-engines firing="all" out="3"></spx-engines>', 'Engine lost'),
  tile('<div style="zoom:2.4"><spx-state-tile state="moving" style="gap:0"></spx-state-tile></div>', 'Hook moving'),
  tile('<div style="zoom:2.4"><spx-schematic label="A pump" width="90" height="60"><spx-pipe points="0,30 22,30; 68,30 90,30"></spx-pipe><spx-fitting kind="pump" x="45" y="30" state="open" label="Pump"></spx-fitting></spx-schematic></div>', 'Pump'),
].join('')}</div>`;

export default {
  'evidence/photographs': {
    position: pair(grid(bent, 205, 'In the photograph'), grid((point) => point, 145, 'Laid flat')),
    'type-size': sizes,
    typeface: faces,
  },
  'evidence/color': { 'one-ground-in-twelve-photographs': grounds },
  'evidence/engineers': { 'what-spacex-has-said': pair(readable, press) },
  'evidence/guesses': { 'what-is-a-guess': unseen },
  'evidence/geometry': {
    'the-forward-view-is-a-camera': forward + pair(camera, ball),
    'at-a-docking': pair(port(19.82, ' marks="guides"', ' second-range="19.89" range-rate="0.01" second-range-rate="0.02"'), port(4.44, '')),
    'at-a-launch': ascent,
    'at-the-hooks': pair(hooks, signs),
    'at-the-pipes': pair(pipes, tank),
    'the-globe-the-map-and-the-orbit': pair(space, globe) + flat,
    'the-vehicle-screen': pair(gauge, craft),
  },
};
