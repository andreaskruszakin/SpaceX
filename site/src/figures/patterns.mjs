// The pictures on the pages of the patterns. Each number in one comes from the page it is on.
import { drawing, live } from './parts.mjs';

/** Two changes side by side, and one under the other on a phone. Written here because the grid is on no other page. */
const GRID = `<style>
.changes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px 24px; }
.changes h3 { font-size: 1.125rem; font-weight: 700; line-height: 1.35; letter-spacing: 0; }
.changes > div > * + * { margin-block: 12px 0; }
.changes + .fold { margin-top: 32px; }
.changes .figure .stage { padding-block: 16px; }
.text > h3 + .shake, .shake + p { margin-top: 12px; }
/* A picture beside an example with its code is as tall as that example. */
@container (min-width: 760.02px) {
  .changes > :has(+ * .play) { display: flex; flex-direction: column; }
  .changes > :has(+ * .play) > .figure { flex: 1; display: grid; align-items: center; }
  .changes > :has(+ * .play) .stage { height: 100% !important; }
}
@container (max-width: 760px) { .changes { grid-template-columns: minmax(0, 1fr); } }
</style>`;

/** A drawing of 400 by 240 that fills its panel, so its words stay readable in half a page and on a phone. */
const small = (svg, alt) => drawing(`<svg viewBox="0 0 400 240" style="font-size:17px" aria-hidden="true">${svg}</svg>`, { alt }).replace('drawn"', 'drawn" style="padding:0;overflow:hidden"');
/** The same drawing in the middle of a whole page. */
const wide = (svg, alt, [w, h] = [400, 240]) => drawing(`<svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px;margin:auto;font-size:17px" aria-hidden="true">${svg}</svg>`, { alt }).replace('drawn"', 'drawn" style="padding-inline:0"');

const line = (d, color = 'var(--ink)', width = 2, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** An arm, a leg or a back: one thick line. */
const limb = (d, width = 18, color = 'var(--ink)') => line(d, color, width);
const word = (x, y, text, color = 'var(--ink)', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}">${text}</text>`;
const ACCENT = 'var(--accent)';
const SOFT = 'var(--soft)';

const arm = small(
  [
    line('M130 17A103 103 0 0 1 130 223', SOFT, 1.5, 'stroke-dasharray="2 6"'),
    `<path d="M130 120L219.2 68.5A103 103 0 0 1 219.2 171.5Z" fill="${ACCENT}" opacity=".18"/>`,
    line('M130 120L219.2 68.5A103 103 0 0 1 219.2 171.5Z', ACCENT),
    line('M92 92V212H168', SOFT, 6),
    '<circle cx="124" cy="76" r="20"/>',
    limb('M120 118V190H168', 24),
    limb('M130 120H212', 14),
    word(250, 78, '30°', ACCENT, 'start'), word(250, 174, '30°', ACCENT, 'start'), word(250, 126, 'Above 2 g', 'var(--ink)', 'start'),
  ].join(''),
  'A person in a seat. The arm is only sure inside a cone of 30° above and 30° below straight ahead',
);

const glove = small(
  [
    '<rect x="98" y="76" width="96" height="96" rx="4" fill="var(--paper)"/><rect x="206.8" y="76" width="96" height="96" rx="4" fill="var(--paper)"/>',
    line('M98 76h96v96h-96zM206.8 76h96v96h-96z', ACCENT),
    line('M98 56H194M98 50v12M194 50v12M206.8 50v12'),
    `<path d="M108 250V136a38 38 0 0 1 76 0V250Z" fill="${SOFT}"/>`,
    line('M124 250V142a22 22 0 0 1 44 0V250', 'var(--panel)', 1.5),
    word(146, 42, '60 px'), word(212, 42, '8 px', 'var(--ink)', 'start'),
  ].join(''),
  'A finger in a glove covers most of a target of 60 px. The next target is 8 px away',
);

const pen = small(
  [
    `<circle cx="120" cy="96" r="34" fill="${ACCENT}" opacity=".18"/><circle cx="120" cy="96" r="34" fill="none" stroke="${ACCENT}" stroke-width="2"/>`,
    `<circle cx="280" cy="96" r="34" fill="none" stroke="${SOFT}" stroke-width="2"/>`,
    limb('M122 102L150 176', 30),
    line('M282 98L291 120', SOFT, 3), line('M293 124L314 174', SOFT, 11),
    word(120, 40, 'Faster', ACCENT), word(130, 222, 'Finger'), word(300, 222, 'Stylus', SOFT),
  ].join(''),
  'A finger and a stylus on two targets. The finger is faster',
);

const push = small(
  [
    line('M316 24V216', SOFT, 6),
    `<g opacity=".16"><circle cx="146" cy="66" r="20"/>${limb('M146 106L132 166L164 204', 24)}</g>`,
    '<circle cx="196" cy="66" r="20"/>',
    limb('M196 106L182 166L214 204', 24), limb('M198 108H304', 14),
    line('M110 126H44M58 114L44 126L58 138', ACCENT, 3),
    word(340, 126, 'Glass', 'var(--ink)', 'start'),
  ].join(''),
  'A floating person presses the glass and drifts away from it',
);

const reach = small(
  [
    '<rect x="70" y="24" width="260" height="146" rx="6" fill="var(--paper)"/>',
    `<path d="M106 170L122 142H278L294 170Z" fill="${ACCENT}"/>`,
    [150, 175, 200, 225, 250].map((x) => `<circle cx="${x}" cy="156" r="5" fill="var(--paper)"/>`).join(''),
    limb('M232 250L226 166', 22),
    line('M200 62V112M188 100L200 112L212 100', SOFT),
  ].join(''),
  'An arm comes from below and reaches the bar at the bottom of a display first',
);

const sun = small(
  [
    '<path d="M0 0H200V240H0Z" fill="#fff"/><path d="M200 0H400V240H200Z" fill="#000"/>',
    [100, 300].map((x) => `<circle cx="${x}" cy="120" r="76" fill="#151c23"/><text x="${x}" y="108" text-anchor="middle" fill="#cad3dc">Altitude</text><text x="${x}" y="144" text-anchor="middle" fill="#fff" style="font-size:32px">393.3</text>`).join(''),
  ].join(''),
  'The same value on a dark disc, over pure white and over pure black',
);

const eye = small(
  [
    '<circle cx="196" cy="120" r="82" fill="var(--paper)"/>',
    line('M152 50.800A82 82 0 1 1 152 189.200'),
    line('M240 50.800A82 82 0 0 1 240 189.200', 'var(--ink)', 6),
    `<path d="M40 92H132L322 120L132 148H40Z" fill="${ACCENT}" opacity=".18"/>`,
    line('M40 92H132L322 120L132 148H40', ACCENT),
    '<ellipse cx="132" cy="120" rx="13" ry="42" fill="var(--panel)" stroke="var(--ink)" stroke-width="2"/>',
    `<circle cx="322" cy="120" r="6" fill="${ACCENT}"/>`,
    word(322, 102, 'Focus', ACCENT, 'start'), word(276, 196, 'Retina', 'var(--ink)', 'start'),
  ].join(''),
  'An eye from the side. The light comes together behind the retina',
);

const place = wide(
  [
    '<rect x="50" y="6" width="300" height="172" rx="6" fill="var(--paper)"/>',
    `<rect x="72" y="26" width="104" height="30" rx="2" fill="${ACCENT}"/>`, word(188, 46, 'Command', 'var(--ink)', 'start'),
    '<path d="M92 178L108 152H292L308 178Z" fill="var(--line)"/>', word(200, 171, 'Bar'),
    '<rect x="128" y="196" width="68" height="38" rx="3" fill="var(--paper)"/><rect x="204" y="196" width="68" height="38" rx="3" fill="var(--paper)"/>',
    line('M128 234H272', ACCENT, 3), word(284, 221, 'Keys', 'var(--ink)', 'start'),
  ].join(''),
  'A display with the command near its top, the bar at its bottom and the two keys on the console under it',
);

/** Three displays, each on a place of its own. */
const own = wide(
  [
    [0, '<circle cx="100" cy="62" r="34"/>'],
    [2, '<path d="M100 20C116 36 120 60 118 96H82C80 60 84 36 100 20Z"/>'],
    [3, '<path d="M52 34H148M52 54H148M52 74H118"/>'],
  ].map(([at, shape], i) => `<g transform="translate(${i * 220 + 30} 6)"><rect width="200" height="140" rx="5" fill="var(--paper)"/><g fill="none" stroke="${SOFT}" stroke-width="2">${shape}</g><path d="M22 140L36 112H164L178 140Z" fill="var(--line)"/>${[0, 1, 2, 3, 4].map((n) => `<circle cx="${52 + n * 24}" cy="126" r="5" fill="${n === at ? ACCENT : SOFT}"/>`).join('')}${line(`M${42 + at * 24} 138.500h20`, ACCENT, 3)}</g>`).join(''),
  'Three displays side by side, each with its own bar on a different place',
  [700, 152],
);

/** NASA's reading test, drawn at its real size: 0.7 g at 12 Hz is 1.2 mm each way. The same two values in the two sizes of the test and in ours. */
const VALUES = [['Cabin pressure', '14.70', 'psia'], ['Loop A flow', '63.8', 'kg/h']];
const print = (size) => `<dl style="font-size:${size}pt">${VALUES.map(([label, value, unit]) => `<div><dt>${label}</dt><dd>${value} ${unit}</dd></div>`).join('')}</dl>`;
const shake = `<figure class="shake framed spx-dark"><div class="stage"><div class="shaken">
<div><p>10 point</p>${print(10)}</div><div><p>14 point</p>${print(14)}</div><div class="spx"><p>40 px</p>${VALUES.map(([label, value, unit]) => `<spx-readout label="${label}" value="${value}" unit="${unit}"></spx-readout>`).join('')}</div>
</div></div><figcaption><button class="button" type="button" aria-pressed="false" data-shake>Shake the screen</button><span>12 Hz at 0.7 g, 1.2 mm each way. In NASA's test the person moved.</span></figcaption></figure>`;

/** As tall as a drawing beside it. The page fits what stands in it, so a size of its own goes on a `<div>` inside. */
const LOW = { height: 240 };
export default {
  'patterns/space': {
    'what-changes-for-the-body': GRID,
    'an-arm-reaches-less-far': arm,
    'a-finger-wears-a-glove': glove,
    'a-finger-is-faster-than-a-stylus': pen,
    'a-push-moves-you-back': push,
    'an-arm-is-held-up': reach,
    'the-sun-shines-on-the-screen': sun,
    'eyes-become-farsighted': eye,
    'the-screen-shakes': shake,
    'a-burn-has-no-undo': live('<div inert style="display:grid;justify-items:center;gap:16px;width:auto;--spx-u:0.6px;--spx-type-floor:0px"><spx-button kind="command">Start deorbit burn</spx-button><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel" action="cancel"></spx-key><spx-key label="Execute" icon="execute" action="execute"></spx-key></spx-keys></div>', LOW),
    'a-healthy-craft-is-watched-for-hours': live('<spx-readout label="Cabin pressure" value="14.70" unit="psia"></spx-readout><spx-readout label="Cabin temp" value="28.1" unit="°C" status="caution"></spx-readout><spx-readout label="Loop A flow" value="63.8" unit="kg/h"></spx-readout><spx-readout label="Altitude" value="393.3" unit="km"></spx-readout>', LOW),
    'the-screen-can-fail': live('<spx-handle></spx-handle>', LOW),
  },
  'patterns/alerts': {
    'pick-the-color': live('<spx-readout label="Act now" value="32.4" unit="°C" status="warning"></spx-readout><spx-readout label="Look soon" value="28.1" unit="°C" status="caution"></spx-readout><spx-readout label="Healthy" value="22.5" unit="°C"></spx-readout>', { height: 200 }),
  },
  'patterns/command': { 'place-the-button-near-the-top': place },
  'patterns/navigation': { 'give-each-display-its-own-bar': own },
};
