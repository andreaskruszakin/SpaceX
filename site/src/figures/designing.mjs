// The pictures of the design rules. Nearly all of them are our own elements at work. A figure stands right under the heading it is for, so
// the heading says the rule and the figure shows it.
import { verdict } from '../code.mjs';
import { drawing } from './parts.mjs';

const base = (process.env.SITE_BASE ?? '').replace(/\/$/, '');
/** The same number of px at every width until a phone is too narrow for it. The box is a container, so the unit follows its width. */
const unit = (most, share = most / 5.4) => `--spx-u:min(${most}px,${share.toFixed(3)}cqi)`;

const SMALL = 'font-size:15px;line-height:1.35;color:var(--spx-color-text-soft);text-align:center;text-wrap:balance';
/** Elements side by side, each over a few words of its own. `tall` holds the room of the elements until they have drawn. */
const row = (cells, { least = 170, tall = 120, size = 0.75, from = 'center' } = {}) =>
  `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${least}px),1fr));gap:40px 24px;--spx-u:${size}px">${cells.map(([html, words = '']) => `<div style="display:grid;grid-template:1fr auto/minmax(0,1fr);justify-items:center;gap:16px"><div style="display:flex;flex-wrap:wrap;place-content:${from} center;align-items:center;gap:16px 36px;min-height:${tall}px;width:100%">${html}</div>${words && `<p style="${SMALL}">${words}</p>`}</div>`).join('')}</div>`;
const shown = (cells, { ground = 'spx-dark', ...more } = {}) => `<figure class="figure"><div class="stage spx ${ground}">${row(cells, more)}</div></figure>`;

/** What to do and what not to, as on the page of a component. `tall` is the room both hold until they have drawn. */
const pair = (right, wrong, { tall = 130, size = 0.75, mark = '' } = {}) =>
  `<figure class="figure"${mark}><div class="pair" style="margin:0">${[['right', right], ['wrong', wrong]].map(([kind, html]) => `<div class="case ${kind}"><p class="verdict">${verdict(kind)}${kind === 'right' ? 'Do this' : 'Not this'}</p><div class="stage spx spx-dark"${kind === 'wrong' ? ' inert' : ''}><div style="display:flex;flex-wrap:wrap;place-content:center;align-items:center;gap:20px 36px;min-height:${tall}px;--spx-u:${size}px">${html}</div></div></div>`).join('')}</div></figure>`;
/** Numbered steps, as wide as their words, so they stand in the middle and off the edge of a phone. */
const steps = (...list) => `<div style="display:grid;gap:24px;width:fit-content;max-width:min(320px,100% - 32px)">${list.map(([number, text]) => `<spx-step number="${number}">${text}</spx-step>`).join('')}</div>`;
const wide = (px, html) => `<div style="width:min(100%,${px}px)">${html}</div>`;

/** A function that runs on the page, on the figure with that mark. It starts when the figure is in view, goes through its steps once, and does
 *  nothing where a reader asked for less motion. Whoever presses something has the figure to themselves. */
const plays = (name, steps, every) => `<script type="module">{
const root = document.querySelector('[data-plays=${name}]');
const steps = (${steps})(root);
let timer;
const go = (i) => { if (i < steps.length) { steps[i](); timer = setTimeout(go, ${every}, i + 1); } };
const view = new IntersectionObserver(([{ isIntersecting }]) => { clearTimeout(timer); if (isIntersecting) timer = setTimeout(go, 700, 0); }, { threshold: 0.4 });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) view.observe(root);
root.addEventListener('pointerdown', () => { clearTimeout(timer); view.disconnect(); });
}</script>`;

const gauge = (value, more = '') => `<spx-gauge label="CO2" value="${value}" unit="mmHg" max="6" caution-high="3" warning-high="4"${more}></spx-gauge>`;
const readout = (value, more = '', label = 'Cabin pressure', unit = 'psia') => `<spx-readout label="${label}" value="${value}" unit="${unit}"${more}></spx-readout>`;
const option = (value, on, more = '') => `<spx-options label="Cabin light" value="${on}"${more}>${value.map((name) => `<spx-option value="${name.toLowerCase()}">${name}</spx-option>`).join('')}</spx-options>`;
const LIGHT = ['High', 'Low', 'Off'];
const keys = (lamp = '') => `<spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel"${lamp}></spx-key><spx-key label="Execute" icon="execute"${lamp}></spx-key></spx-keys>`;
const row1 = (label, value) => `<spx-row label="${label}" value="${value}"></spx-row>`;
const AIR = (co2) => `${gauge(co2)}<spx-gauge label="Cabin temp" value="22.4" unit="°C" min="10" max="40" caution-high="27" warning-high="31"></spx-gauge>`;

/** What a vehicle screen shows, for one that comes on. */
const BIG = [gauge(1.2), ...[['Cabin temp', 22.4, '°C', 'max="33" caution-high="27" warning-high="30"'], ['Cabin pressure', 14.7, 'psia', 'max="19"'], ['PPO2', 3.1, 'psia', 'max="4.2"']].map(([label, value, unit, more]) => `<spx-gauge label="${label}" value="${value}" unit="${unit}" ${more}></spx-gauge>`)];
const LITTLE = [['Loop A', 26.48, '°C', 45], ['Loop B', 20.02, '°C', 45], ['Net pwr 1', 1240, 'W', 2000], ['Net pwr 2', 1180, 'W', 2000]].map(([label, value, unit, most]) => `<spx-gauge look="small" label="${label}" value="${value}" unit="${unit}" max="${most}"></spx-gauge>`);

/** The screen with the sizes of its parts. Everything is the display's own px divided by 7.68. */
const screen = ({ names = true, mark = '' } = {}) => `<svg viewBox="0 0 ${names ? 372 : 250} 141" aria-hidden="true" style="max-width:${names ? 440 : 300}px;margin:auto">
  <path d="M0 0h250v140.6H0z" fill="var(--paper)"/>
  <path d="M0 131.2h250v9.4H0z" fill="var(--accent)" opacity=".3"/>
  <path d="M1.5 1.5h247V14H1.5z" fill="var(--accent)" opacity=".3"/>${mark}
  <path d="M3 1h244q2 0 2 2v122.5l-4 4H5l-4-4V3q0-2 2-2z" fill="none" stroke="var(--ink)" stroke-width="1"/>
  ${names ? `<path d="M254 7.5h12M254 66h12M247 128l8-12h11M254 136h12" fill="none" stroke="var(--soft)" stroke-width=".7"/>
  <g font-size="17"><text x="271" y="13">Strip 100</text><text x="271" y="71">One subject</text><text x="271" y="118">Cut 28</text><text x="271" y="139">Bar 72</text></g>` : ''}
</svg>`;

/** A gap between two things, filled, with its name and its size at the end. */
const gap = (name, px, more = '') => `<div style="display:flex;align-items:center;gap:10px;height:calc(var(--spx-space-${name})*var(--spx-u));${more}"><i style="flex:1;height:100%;background:color-mix(in srgb,var(--spx-color-rate) 55%,transparent)"></i><b style="flex:none;width:86px;font-size:15px;font-weight:400;line-height:0;color:var(--spx-color-rate)">${px} ${name}</b></div>`;
const words = (size, weight, text, color = 'text') => `<p style="font-size:calc(var(--spx-size-${size})*var(--spx-u));font-weight:${weight};line-height:1.1;color:var(--spx-color-${color})">${text}</p>`;

const SIZES = [['display', '100', 400], ['readout', '393.3km', 400], ['title', 'Coast to Trunk Jettison', 400], ['heading', 'Crew Interrupt Conditions', 400], ['body', '30° sustained attitude error', 400], ['label', 'INERTIAL VELOCITY', 400], ['fine', 'POINTING MODE', 400]];
const PX = { display: 72, readout: 40, title: 32, heading: 24, body: 20, label: 16, fine: 11 };

const SUBJECTS = [
  ['alert', 'Something is wrong', '<spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>'],
  ['readout', 'A value', '<spx-readout label="Altitude" value="393.3" unit="km"></spx-readout>'],
  ['gauge', 'A value with limits', gauge(0.9)],
  ['level', 'How full', [98, 27, 9].map((value, i) => `<spx-level label="Battery ${i + 1}" value="${value}"></spx-level>`).join('')],
  ['clock', 'A time', '<spx-clock label="Splashdown time" seconds="-5091"></spx-clock>'],
  ['button', 'A command', '<spx-button kind="command">Far field pointing</spx-button>'],
  ['options', 'One of a few', option(LIGHT, 'high')],
  ['stepper', 'A level to set', '<spx-stepper label="Intercom" value="9" min="-30" max="12" unit="dB" signed></spx-stepper>'],
  ['globe', 'Where the craft is', '<div style="width:calc(900*var(--spx-u));height:calc(760*var(--spx-u))"><spx-globe latitude="21" longitude="18" along="75" node="-82"></spx-globe></div>'],
];
const elements = `<ul class="cards faces">${SUBJECTS.map(([slug, when, html]) => `<li><div class="face small spx spx-dark" inert aria-hidden="true" data-demo="${slug}"><div>${html}</div></div><a href="${base}/components/${slug}/"><b>${when}</b><span>${slug[0].toUpperCase()}${slug.slice(1)}</span></a></li>`).join('')}</ul>`;

const needle = (root) => {
  const [right, wrong] = root.querySelectorAll('spx-gauge');
  let count;
  const to = (value) => () => {
    const from = wrong.value;
    const start = performance.now();
    right.value = value;
    clearInterval(count);
    count = setInterval(() => {
      const part = Math.min(1, (performance.now() - start) / 1400);
      wrong.value = +(from + (value - from) * part).toFixed(1);
      if (part === 1) clearInterval(count);
    }, 60);
  };
  return [14.7, 6, 17.5, 12].map(to);
};
const moves = (root) => {
  const [options, alert, tray, ring, ball, level] = ['spx-options', 'spx-alert', 'spx-tray', 'spx-docking-ring', 'spx-attitude-ball', 'spx-level'].map((name) => root.querySelector(name));
  const at = (light, gone, hooks, [pitch, yaw, roll]) => () => {
    options.value = light;
    alert.hidden = tray.hidden = gone;
    ring.hooks = hooks;
    level.value = Math.round(98 - hooks * 4.5);
    Object.assign(ball, { pitch, yaw, roll });
  };
  return [at('low', true, 12, [18, -30, 24]), at('off', false, 4, [-14, 34, -18]), at('low', true, 12, [6, 60, 8]), at('high', false, 0, [0, 0, 0])];
};
const comesOn = (root) => {
  const display = root.querySelector('spx-display');
  return [() => {
    display.enter = false;
    display.updateComplete.then(() => (display.enter = true));
  }];
};

export default {
  'designing/introduction': {
    color: shown([[AIR(0.9), 'All is well'], [`${AIR(3.4)}<spx-alert status="caution" time="14:22:40" acknowledged>CO2 high</spx-alert>`, 'One thing is wrong']], { least: 290, tall: 230, size: 0.7, from: 'start' }),
    words: shown([['<spx-readout label="Altitude" value="393.3" unit="km"></spx-readout><spx-readout label="Inertial velocity" value="7.69" unit="km/s"></spx-readout><spx-readout label="Inclination" value="51.62" unit="°"></spx-readout>']], { tall: 90, size: 1 }),
    layout: drawing(screen(), { alt: 'A screen: a strip of 100 px on top, one subject in the middle, a frame with its two lower corners cut by 28 px, and a bar of 72 px at the bottom' }),
    commands: shown([['<spx-button kind="command">Far field pointing</spx-button>', 'Arm'], [keys(' lamp="on"'), 'Execute']], { least: 250, tall: 150 }).replace('class="stage', 'inert class="stage'),
    motion: pair('<spx-gauge label="Cabin" value="12" unit="psia" max="20" digits="1"></spx-gauge>', '<spx-gauge label="Cabin" value="12" unit="psia" max="20" digits="1"></spx-gauge>', { tall: 150, mark: ' data-plays="needle"' }) + plays('needle', needle, 2600),
    'which-element': elements,
  },
  'designing/color': {
    'what-each-color-means': shown([
      [readout('14.7'), 'White, a value'],
      [readout('150', ' status="rate"', 'Attitude rate', '°/m'), 'Blue, a rate'],
      [readout('0.6', ' status="nominal"', 'Roll error', '°'), 'Green, a small error'],
      ['<spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>', 'Yellow, look soon'],
      ['<span style="display:flex;align-items:center;gap:10px;font-size:20px"><spx-icon name="power" status="degraded" style="--spx-icon-size:40px"></spx-icon>Power</span>', 'Orange, no spare left'],
      ['<spx-alert status="warning" time="14:31:09" acknowledged>Cabin pressure low</spx-alert>', 'Red, act now'],
    ], { least: 200, tall: 84 }),
    'one-value-on-its-way-out-of-its-limits': shown([[gauge(1.2), 'Fine'], [gauge(3.4), 'Caution'], [gauge(4.8), 'Warning']], { tall: 150 }),
    'green-is-for-an-error': pair(`${readout('14.7')}${readout('0.6', ' status="nominal"', 'Roll error', '°')}`, readout('14.7', ' status="nominal"'), { tall: 90 }),
    'a-word-or-a-glyph-beside-a-color': pair('<span style="display:flex;align-items:center;gap:10px;font-size:20px"><spx-icon name="air" status="caution" style="--spx-icon-size:36px"></spx-icon>Cabin air: caution</span>', '<span style="display:flex;align-items:center;gap:12px;font-size:20px"><i style="width:16px;height:16px;border-radius:50%;background:var(--spx-color-caution)"></i>Cabin air</span>', { tall: 70 }),
    'what-is-selected-is-white': pair(option(LIGHT, 'high'), `<div style="display:grid;--spx-color-text:var(--spx-color-rate)">${option(LIGHT, 'high')}</div>`.replaceAll(/(value="(?:low|off)")>/g, '$1 style="--spx-color-text:#fff">'), { tall: 210 }),
    'one-panel-deep': pair(
      wide(300, `<spx-panel heading="Crew Interrupt Conditions">${row1('Attitude rate', '600°/m')}${row1('Attitude error', '30°')}</spx-panel>`),
      wide(300, `<spx-panel heading="Crew Interrupt Conditions"><div style="padding-top:12px"><spx-panel heading="Attitude" style="--spx-color-surface:var(--spx-color-field)">${row1('Attitude rate', '600°/m')}</spx-panel></div></spx-panel>`), { tall: 170, size: 0.65 }),
    text: shown([
      [readout('393.3', '', 'Altitude', 'km'), '<code>text-soft</code> over <code>text</code>'],
      [words('body', 400, 'No signal', 'text-faint'), '<code>text-faint</code>'],
      ['<span style="padding:10px 20px;border-radius:3px;font-weight:700;font-size:16px;background:var(--spx-color-text);color:var(--spx-color-text-invert)">High</span>', '<code>text-invert</code>'],
    ].map(([html, name]) => [html, name.replace(/<\/?code>/g, '')]), { tall: 70 }),
    'the-white-mode': `<figure class="figure"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:3px;border-radius:var(--round);overflow:hidden;box-shadow:0 0 0 1px var(--line)">${['spx-dark', 'spx-white'].map((ground) => `<div class="stage spx ${ground}" style="border-radius:0"><div style="display:flex;flex-wrap:wrap;place-content:center;align-items:center;gap:28px;min-height:260px;--spx-u:.75px">${gauge(1.2)}${readout('393.3', '', 'Altitude', 'km')}<spx-alert status="warning" time="14:31:09" acknowledged>Cabin pressure low</spx-alert></div></div>`).join('')}</div></figure>`,
  },
  'designing/type': {
    'seven-sizes': `<figure class="figure"><div class="stage spx spx-dark"><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:18px 20px;${unit(1, 0.24)};max-inline-size:620px">${SIZES.map(([name, text, weight]) => `${words(name, weight, text)}<p style="font-size:15px;color:var(--spx-color-text-soft);text-align:right">${name} ${PX[name]}</p>`).join('')}</div></div></figure>`,
    'bold-for-commands-and-answers': shown([[wide(560, `<spx-panel kind="interrupt" heading="Crew Interrupt Conditions">${row1('30° sustained attitude error', 'FAR FIELD POINTING')}${row1('600°/m attitude rate', 'FAR FIELD POINTING')}</spx-panel>`)]], { tall: 150, size: 0.8 }),
    'capitals-for-a-label-never-for-a-sentence': pair(steps(['2.1', 'Close and lock visors.']), steps(['2.1', 'CLOSE AND LOCK VISORS.']), { tall: 60 }),
    'the-unit-is-part-of-the-number': pair(readout('393.3', '', 'Altitude', 'km'), '<spx-readout label="Altitude" value="393.3 km"></spx-readout>', { tall: 70, size: 1 }),
    'a-minus-as-wide-as-a-digit': pair(...['−', '-'].map((minus) => `<div style="display:grid;gap:6px;font-size:40px;line-height:1.1;font-variant-numeric:tabular-nums"><p>+12.0</p><p>${minus}12.0</p><p>${minus}30.0</p></div>`), { tall: 150 }),
    'a-small-screen-is-a-picture': shown([
      [`<div style="width:min(100%,300px)"><spx-display label="Orbit"><spx-strip slot="top"><spx-readout size="heading" label="Active phase" value="Deorbit Coast"></spx-readout><spx-clock label="Splashdown time" seconds="-5091"></spx-clock><spx-readout slot="readouts" label="Altitude" value="393.3" unit="km"></spx-readout></spx-strip></spx-display></div>`, 'To recognize'],
      [readout('393.3', '', 'Altitude', 'km'), 'To read'],
    ], { least: 260, tall: 170, size: 1 }),
  },
  'designing/layout': {
    'the-parts-of-a-screen': drawing(screen(), { alt: 'A screen: a strip of 100 px on top, one subject in the middle, a frame with its two lower corners cut by 28 px, and a bar of 72 px at the bottom' }),
    'one-unit-for-every-length': shown([1, 0.75, 0.5].map((size) => [`<div style="--spx-u:${size}px"><spx-button icon="forward" label="Next phase" style="--spx-button-size:calc(64 * var(--spx-u))"></spx-button></div>`, `${size}px makes ${64 * size}px`]), { least: 120, tall: 70 }),
    space: `<figure class="figure"><div class="stage spx spx-dark"><div style="display:flex;max-inline-size:520px;padding-block:28px;background:var(--spx-color-surface);${unit(1.8, 0.5)}">
      <div style="flex:none;display:grid;place-items:center;width:calc(var(--spx-space-inset)*var(--spx-u));margin-block:-28px;background:color-mix(in srgb,var(--spx-color-rate) 55%,transparent);font-size:15px;line-height:1.2;text-align:center"><span>32<br>inset</span></div>
      <div style="flex:1;min-width:0;padding-right:16px">${words('label', 400, 'ALTITUDE', 'text-soft')}${gap('hair', 4)}${words('heading', 400, '393.3km')}${gap('row', 16)}<div style="display:flex;align-items:center;gap:0">${['Yes', 'No'].map((word) => `<span style="padding:8px 16px;border:2px solid var(--spx-color-line);border-radius:3px;font-size:16px;font-weight:700">${word}</span>`).join('<i style="width:calc(var(--spx-space-tight)*var(--spx-u));height:38px;background:color-mix(in srgb,var(--spx-color-rate) 55%,transparent)"></i>')}<b style="margin-left:auto;width:86px;font-size:15px;font-weight:400;color:var(--spx-color-rate)">8 tight</b></div>${gap('group', 40)}${words('body', 400, 'Next step')}</div>
    </div></div></figure>`,
    'things-you-press': pair(...[[64, 8], [34, 2]].map(([size, space]) => `<div style="display:flex;gap:${space}px;--spx-button-size:${size}px;--spx-u:${size / 64}px"><spx-button icon="minus" label="Less"></spx-button><spx-button icon="plus" label="More"></spx-button></div>`), { tall: 90 }),
    'three-screens-side-by-side': `<figure class="figure"><a href="${base}/templates/cockpit/"><img src="${base}/photos/crew-dragon-cockpit-display-phone.webp" width="900" height="506" loading="lazy" alt="Three displays side by side in the cabin, with the keys under them" style="display:block;width:100%;height:auto;border-radius:var(--round)"></a></figure>`,
  },
  'designing/commands': {
    'arm-it-then-execute-it': shown([
      ['<spx-button kind="command">Suit leak check</spx-button>', '1. Press'],
      [`<spx-button kind="command" selected>Suit leak check</spx-button>${keys(' lamp="on"')}`, '2. Execute'],
      ['<spx-button kind="command" running>Suit leak check</spx-button>', '3. Under way'],
    ], { least: 210, tall: 220 }).replace('class="stage', 'inert class="stage'),
    'one-action-or-two': shown([
      ['<spx-button kind="halt">Halt leak check</spx-button>', 'The craft: two actions'],
      ['<spx-stepper label="Alerts" value="50" step="5"></spx-stepper>', 'The cabin: one action'],
      ['<spx-button kind="pill" icon="minus">Settings</spx-button>', 'The view: one action'],
    ], { tall: 150 }),
    'name-the-action-and-ask-nothing': pair('<spx-button kind="command">Initiate suit leak check</spx-button>', wide(300, '<div style="position:relative;height:200px"><spx-dialog open heading="Are you sure?" state="Start"><spx-button slot="actions">Yes</spx-button></spx-dialog></div>'), { tall: 200, size: 0.6 }),
    'keys-for-when-no-screen-works': shown([
      ['<spx-keys label="Display"><spx-key label="Reset" icon="reset"></spx-key></spx-keys>', 'Can be undone'],
      ['<spx-keys label="Emergency" columns="1" lip="red"><spx-guard label="Fire"><spx-key label="Fire" icon="fire-pyro"></spx-key></spx-guard></spx-keys>', 'Can\'t be undone'],
      ['<div style="--spx-u:.3px"><spx-handle label="Eject"></spx-handle></div>', 'The last resort'],
    ], { tall: 190 }),
    'near-the-top-away-from-the-bar': drawing(screen({ names: false, mark: '<rect x="172" y="24" width="62" height="17" rx="1.5" fill="var(--ink)"/>' }), { alt: 'A screen with its command near the top on the right, far from the bar at the bottom' }),
  },
  'designing/motion': {
    'the-needle-glides-the-number-is-there-at-once': pair('<spx-gauge label="Cabin" value="12" unit="psia" max="20" digits="1"></spx-gauge>', '<spx-gauge label="Cabin" value="12" unit="psia" max="20" digits="1"></spx-gauge>', { tall: 200, size: 1, mark: ' data-plays="needle"' }) + plays('needle', needle, 2600),
    'what-moves-and-for-how-long': shown([
      [option(LIGHT, 'high'), 'Slides, 180 ms'],
      ['<spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>', 'In 220 ms, out 140 ms'],
      ['<spx-tray heading="Seat 2 audio"><spx-stepper label="Alerts" value="50"></spx-stepper></spx-tray>', 'In 260 ms, out 140 ms'],
      ['<spx-docking-ring state="latched" hooks="0" style="width:180px"></spx-docking-ring>', 'Hooks close, 420 ms'],
      ['<spx-attitude-ball pitch="0" yaw="0" roll="0" style="width:180px"></spx-attitude-ball>', 'Turns, 420 ms'],
      ['<spx-level label="Battery" value="98" style="width:180px"></spx-level>', 'Fills, 420 ms'],
    ], { least: 200, tall: 200 }).replace('<figure class="figure"', '<figure class="figure" data-plays="moves"') + plays('moves', moves, 1800),
    'a-screen-that-comes-on': `<figure class="figure" data-plays="enter"><div class="stage spx spx-dark" style="padding:0"><div><spx-display label="Vehicle">${[BIG, LITTLE].map((group) => `<div style="display:grid;grid-template-columns:repeat(4,1fr);place-items:center;height:50%;padding-inline:calc(100*var(--spx-u))">${group.join('')}</div>`).join('')}</spx-display></div></div></figure>${plays('enter', comesOn, 600)}`,
  },
  'designing/words': {
    'labels-name-the-quantity': pair(readout('393.3', '', 'Altitude', 'km'), readout('393.3', '', 'Value', 'km'), { tall: 70, size: 1 }),
    'buttons-start-with-the-verb': pair('<spx-button kind="command">Initiate suit leak check</spx-button><spx-button kind="halt">Halt suit leak check</spx-button>', '<spx-button kind="command">OK</spx-button><spx-button kind="halt">Stop</spx-button>', { tall: 130 }),
    'one-action-per-step': pair(steps(['2.1', 'Close and lock visors.'], ['2.2', 'Confirm all four visors are locked.']), steps(['2.1', 'Visors should be closed and locked, and then all four can be confirmed.']), { tall: 110 }),
    'notes-say-what-to-do-and-why': pair('<spx-note>Keep still for the last 15 seconds, or the pressure reading is wrong and the check starts over.</spx-note>', '<spx-note>Please note that care should be taken.</spx-note>', { tall: 110 }),
    'alerts-name-the-system-first': pair('<spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>', '<spx-alert status="caution" time="14:22:40" acknowledged>Oops! Something went wrong</spx-alert>', { tall: 70 }),
    'numbers-keep-their-shape': pair(`${readout('0.6', ' status="nominal"', 'Roll error', '°')}${readout('393.3', '', 'Altitude', 'km')}`, `<spx-readout label="Roll error" value=".6" status="nominal"></spx-readout><spx-readout label="Altitude" value="393"></spx-readout>`, { tall: 70 }),
    'an-old-number-says-so': shown([[readout('393.3', '', 'Altitude', 'km'), 'Live'], [readout('393.3', ' stale', 'Altitude', 'km'), 'Stopped updating']], { tall: 90, size: 1 }),
  },
};
