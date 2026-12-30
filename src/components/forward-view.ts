import { css, html, nothing, svg, type SVGTemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, SpxElement, u } from '../base.ts';
import { fixed, signed } from '../flight/format.ts';
import { Glide } from '../glide.ts';
import { arc, band, polar } from '../flight/geometry.ts';
import { marks, project, turn } from '../flight/projection.ts';
import { shape } from '../tokens/index.ts';

/** Half the field, and the ring, in display px. */
const W = 640;
const H = 480;
const RING = 300;
/** A notch cuts this many degrees either side of its axis, and dips this far in. */
const NOTCH = 7.6;
const DIP = 18.3;
/** The heavy part of the ring reaches this far from an axis. */
const HEAVY = 31;
/** 123.4°/m draws 13.7° of worm in the photograph, so one degree a minute is this much arc. */
const WORM = 0.111;
/** The target rides here when it is outside the ring, on the circle of the outer arcs. */
const RIM = 338;

/** The thinner circle inside the ring, of which only the two sides are drawn. */
const INNER = 185;

const BOX = `${-W} ${-H} ${W * 2} ${H * 2}`;

const n = (value: number) => Number(value.toFixed(1));
const n2 = (value: number) => Number(value.toFixed(2));
const at = (r: number, degrees: number) => polar(0, 0, r, degrees).map(n).join(' ');

const AXES = [0, 90, 180, 270] as const;

/** The dip in the ring that holds an axis name: down the side, along the bottom, back up. */
const notch = (axis: number): string => {
  const inner = NOTCH - 1.4;
  const floor = (RING - DIP) / Math.cos((inner * Math.PI) / 180);
  return `M${at(RING, axis - NOTCH)}L${at(floor, axis - inner)}L${at(floor, axis + inner)}L${at(RING, axis + NOTCH)}`;
};

const ring = AXES.map((axis) => arc(0, 0, RING, axis + NOTCH, axis + 90 - NOTCH)).join('');
const heavy = AXES.map((axis) => `${arc(0, 0, RING, axis + NOTCH, axis + HEAVY)}${notch(axis)}${arc(0, 0, RING, axis - HEAVY, axis - NOTCH)}`).join('');

/**
 * Half the width of the two corridors the scales run in, `d` px away from the center. Eight edges were followed in the
 * photograph, from 310 to 630 px out, and they all lie on this one parabola to within a pixel.
 */
const corridor = (d: number) => 99.2 + 1.563e-4 * d * d;
/** Where a corridor starts to show, a little inside the ring, and a distance past every corner of the field. */
const NEAR = 250;
const FAR = 900;
const SIDES = [-1, 1] as const;
const EDGES = AXES.flatMap((axis) => SIDES.map((side) => ({ axis, side })));

/** A point `d` along an axis and `across` to its right. */
const along = (axis: number, d: number, across: number): string => {
  const rad = (axis * Math.PI) / 180;
  return `${n(d * Math.sin(rad) + across * Math.cos(rad))} ${n(-d * Math.cos(rad) + across * Math.sin(rad))}`;
};
/** A parabola is one quadratic curve, whose handle sits halfway along and at `a + b * from * to` across. */
const edge = (axis: number, side: number, from: number, to: number, start: 'M' | 'L' = 'M'): string =>
  `${start}${along(axis, from, side * corridor(from))}Q${along(axis, (from + to) / 2, side * (99.2 + 1.563e-4 * from * to))} ${along(axis, to, side * corridor(to))}`;

/** The four corners between the corridors, which sit a step lighter. */
const corners = AXES.map((axis) => `${edge(axis, 1, RING, FAR)}${edge(axis + 90, -1, FAR, RING, 'L')}Z`).join('');

/**
 * How dark the field is, by distance from the center: read off discovery9 through the modeled camera, 0 for the open field
 * and 1 for the ground of the ring. A soft light sits round the reticle and the ring keeps the darkest band to itself.
 */
const SHADE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.86],
  [15, 0.84],
  [30, 0.6],
  [40, 0.49],
  [50, 0.3],
  [60, 0.16],
  [75, 0.05],
  [90, 0.02],
  [110, 0.07],
  [130, 0.26],
  [150, 0.51],
  [170, 0.74],
  [195, 0.93],
  [210, 1],
  [300, 1],
  [345, 0.9],
  [360, 0.79],
  [380, 0.65],
  [400, 0.51],
  [430, 0.37],
  [460, 0.21],
  [500, 0.1],
  [560, 0],
];

/** Chevrons point the way back to zero. */
const CHEVRON = {
  // Along the pitch scale: a flat tip, pointing down.
  pitch: 'M-43.5 -11.8L-20 11.8H20L43.5 -11.8',
  // Along the yaw scale, pointing right.
  yaw: 'M-15.5 -28.5L15.5 0L-15.5 28.5',
};

const MARK = 'M-21 5.5H-11L-4 0L0 -3.4L4 0L11 5.5H21';

/** Marks that lean with the horizon: `[class, path]`, drawn once and mirrored. */
const both = (draw: (side: number) => string): string => SIDES.map(draw).join('');
const sweep = (r: number, base: number, from: number, to: number) => both((side) => (side > 0 ? arc(0, 0, r, base + from, base + to) : arc(0, 0, r, base - to, base - from)));
const block = (r0: number, r1: number, base: number, from: number, to: number) =>
  both((side) => (side > 0 ? band(0, 0, r0, r1, base + from, base + to) : band(0, 0, r0, r1, base - to, base - from)));
const stop = (r0: number, r1: number, base: number, off: number) => both((side) => `M${at(r0, base + side * off)}L${at(r1, base + side * off)}`);

const HORIZON: ReadonlyArray<readonly [string, string]> = [
  // Above: a filled band with a stop, and an outer arc that is bright near the corridor.
  ['band', block(RING + 1, 318, 0, 21.2, 52.6)],
  ['outer lit', stop(RING, 318, 0, 52.6)],
  ['outer bright', sweep(RIM, 0, 19.7, 42.2)],
  ['outer', sweep(RIM, 0, 42.2, 65.8)],
  // Below: a thin rail between two stops, and a shorter outer arc.
  ['band', block(306, 318, 180, 45.4, 50.2)],
  ['outer lit', stop(RING, 318, 180, 50.2)],
  ['outer thin', sweep(316.5, 180, 29.3, 45.4)],
  ['outer bright', sweep(316.5, 180, 23.8, 29.3)],
  ['outer lit', stop(312.5, 320.5, 180, 23.8)],
  ['outer', sweep(RIM, 180, 19.7, 36.9)],
];

/**
 * With `waist` the field steps in from both sides and leaves room for a scale beside it. Read off a photograph of an ascent:
 * the step is 70 px deep, runs straight for 147 px either side of the middle and is back at full width at 247.
 */
const STEP = 70;
const FLANK = [
  [-H, 0],
  [-247, 0],
  [-147, STEP],
  [147, STEP],
  [247, 0],
  [H, 0],
] as const;
/** Every corner of it is rounded: 28 px at the four outer ones, and 34 where the sides bend. */
const ROUND = [28, 34, 34, 34, 34, 28] as const;
const OUTLINE = ((): Array<[number, number]> => {
  const right = FLANK.map(([y, step], i) => ({ x: W - step, y, r: ROUND[i]! }));
  const around = [...right, ...right.map(({ x, y, r }) => ({ x: -x, y: -y, r }))];
  return around.flatMap(({ x, y, r }, i) => {
    const [a, b] = [around.at(i - 1)!, around[(i + 1) % around.length]!];
    const toward = (p: typeof a): [number, number] => {
      const far = Math.hypot(p.x - x, p.y - y);
      const by = Math.min(r, far / 2) / far;
      return [x + (p.x - x) * by, y + (p.y - y) * by];
    };
    const [from, to] = [toward(a), toward(b)];
    // A quadratic curve through the corner, as eight straight pieces.
    return Array.from({ length: 9 }, (_, k): [number, number] => {
      const t = k / 8;
      const at = (j: 0 | 1, p: number) => (1 - t) ** 2 * from[j] + 2 * t * (1 - t) * p + t * t * to[j];
      return [at(0, x), at(1, y)];
    });
  });
})();
/** In shares of the field, so it scales with the display. */
const CUT = unsafeCSS(`polygon(${OUTLINE.map(([x, y]) => `${n2((50 * (x + W)) / W)}% ${n2((50 * (y + H)) / H)}%`).join(', ')})`);
const RIDGE = `M${OUTLINE.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;

/** What moves in the view. Every figure on it is the value itself. */
type Shape = 'pitch' | 'yaw' | 'roll' | 'pitchError' | 'yawError' | 'pitchRate' | 'yawRate' | 'rollRate' | 'targetRight' | 'targetUp' | 'sunRight' | 'sunUp' | 'zoom';

/** Eight small rays between the disc of the sun and its ring. */
const RAYS = Array.from({ length: 8 }, (_, i) => `M${at(21, i * 45)}L${at(14.6, i * 45 - 13)}L${at(14.6, i * 45 + 13)}Z`).join('');

/**
 * The view out of the front, with the craft's attitude around it. Green is how far off you are, blue is how fast that is
 * changing, white is where you are. When the green and the blue numbers are near zero there is nothing to do.
 *
 * @element spx-forward-view
 * @slot camera - What is out there, behind everything: a video, a picture or `spx-docking-camera`. The ring darkens it so the numbers read over anything.
 * @slot top-left - An instrument, 256 display px across: `spx-gauge` with `look="well"`.
 * @slot top-right - An instrument: `spx-thrusters`.
 * @slot bottom-left - An instrument: `spx-attitude-ball`.
 * @slot bottom-right - An instrument: `spx-docking-ring`, or `spx-engines` on the way up.
 * @slot left - With `waist`, a scale to the left of the field: `spx-tape`.
 * @slot right - With `waist`, a scale to the right of the field.
 * @slot mode - A `spx-chip` at the top of the pitch scale.
 * @slot frame - A `spx-chip` lower left of the ring.
 * @slot view - A `spx-chip` lower right of the ring.
 */
export class SpxForwardView extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: block;
        width: ${u(1280)};
        height: ${u(960)};
        overflow: hidden;
        border-radius: ${u(shape.well)};
        background: ${c('field')};
        isolation: isolate;
      }
      :host::after {
        content: '';
        position: absolute;
        inset: 0;
        border: ${u(2)} solid color-mix(in srgb, ${c('line')} 26%, transparent);
        border-radius: inherit;
        pointer-events: none;
      }
      :host([waist]) {
        overflow: visible;
        border-radius: 0;
        background: none;
      }
      :host([waist])::after {
        content: none;
      }
      .ground {
        position: absolute;
        inset: 0;
        background: ${c('field')};
      }
      :host([waist]) :is(.ground, .camera, svg:not(.ridge)) {
        clip-path: ${CUT};
      }
      .camera {
        position: absolute;
        inset: 0;
      }
      .ridge {
        fill: none;
        stroke: ${c('line')};
        stroke-width: 2;
        opacity: 0.26;
      }
      .side {
        position: absolute;
        top: 50%;
        left: ${u(29)};
        translate: -50% -50%;
      }
      .side.right {
        left: calc(100% - ${u(29)});
      }
      .camera ::slotted(*) {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        font-family: var(--spx-font-family, 'Lato', sans-serif);
        font-variant-numeric: lining-nums tabular-nums;
      }
      /* The ground, the ring and the corridors change only with the roll. On a layer of their own they are not painted again for every number. */
      .still {
        will-change: transform;
      }
      .corners {
        fill: ${c('raised')};
        opacity: 0.14;
      }
      .outer {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: 2.4;
        opacity: 0.4;
      }
      .outer.thin {
        stroke-width: 1.4;
      }
      .outer.lit {
        opacity: 0.9;
      }
      .outer.bright {
        stroke-width: 2.8;
        opacity: 0.9;
      }
      .band {
        fill: ${c('line-strong')};
        opacity: 0.13;
      }
      .ring {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: 2;
        opacity: 0.8;
      }
      .heavy {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 3.4;
        stroke-linejoin: round;
      }
      .inner {
        fill: none;
        stroke: url(#side);
        stroke-width: 2;
      }
      .axis {
        fill: ${c('text')};
        font-size: 12px;
        font-weight: 700;
        text-anchor: middle;
        letter-spacing: 0.04em;
      }
      .scale path {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: 2.2;
      }
      .scale text {
        fill: ${c('text')};
        font-size: 13.6px;
        text-anchor: middle;
      }
      .error {
        fill: ${c('nominal')};
        font-size: 19px;
        text-anchor: middle;
      }
      .rate {
        fill: ${c('rate')};
        font-size: 15.4px;
        text-anchor: middle;
      }
      .here {
        fill: ${c('text')};
        font-size: 16px;
        text-anchor: end;
      }
      .worm {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 7;
      }
      .worm.fast {
        stroke: ${c('caution')};
      }
      .reticle {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 2;
      }
      /* It stands round the reticle on the way up. What it says isn't known. */
      .lozenge {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: 2;
        opacity: 0.45;
      }
      .mark {
        fill: none;
        stroke: ${c('nominal')};
        stroke-width: 3;
        stroke-linejoin: round;
      }
      .target {
        fill: none;
        stroke: ${c('rate')};
        stroke-width: 2.6;
      }
      .target circle:first-child {
        fill: color-mix(in srgb, ${c('canvas')} 85%, transparent);
      }
      .target .solid {
        fill: ${c('rate')};
        stroke: none;
      }
      .sun {
        fill: ${c('caution')};
        stroke: none;
      }
      .sun circle:first-child {
        fill: color-mix(in srgb, ${c('canvas')} 85%, transparent);
        stroke: ${c('caution')};
        stroke-width: 2.4;
      }
      .far text {
        fill: ${c('text')};
        font-size: 21px;
        text-anchor: middle;
      }
      .far .name {
        fill: ${c('text-soft')};
        font-size: 12.4px;
        font-weight: 700;
        letter-spacing: 0.04em;
      }
      .far .second {
        fill: ${c('text-soft')};
        font-size: 16.6px;
        opacity: 0.82;
      }
      .close text {
        paint-order: stroke;
        stroke: color-mix(in srgb, ${c('canvas')} 62%, transparent);
        stroke-width: 4;
        stroke-linejoin: round;
      }
      .corner {
        position: absolute;
        display: grid;
        place-items: center;
        width: ${u(256)};
        height: ${u(256)};
      }
      .tl {
        inset: ${u(14.7)} auto auto ${u(16.5)};
      }
      .tr {
        inset: ${u(14.7)} ${u(16.5)} auto auto;
      }
      .bl {
        inset: auto auto ${u(14.7)} ${u(16.5)};
      }
      .br {
        inset: auto ${u(16.5)} ${u(14.7)} auto;
      }
      .chip {
        position: absolute;
        left: 50%;
        transform: translate(-50%, -50%);
      }
      .chip.mode {
        top: ${u(40)};
      }
      .chip.frame {
        top: ${u(910.5)};
        margin-left: ${u(-268)};
      }
      .chip.view {
        top: ${u(910.5)};
        margin-left: ${u(268)};
      }
    `,
  ];

  /** Degrees above the horizon. */
  @property({ type: Number }) pitch = 0;

  /** Degrees to the right of the reference, −180 to 180. */
  @property({ type: Number }) yaw = 0;

  /** Degrees clockwise. The scales tilt the other way. */
  @property({ type: Number }) roll = 0;

  /** How far pitch is from where it should be, in degrees. */
  @property({ type: Number, attribute: 'pitch-error' }) pitchError = 0;

  /** How far yaw is from where it should be, in degrees. */
  @property({ type: Number, attribute: 'yaw-error' }) yawError = 0;

  /** How far roll is from where it should be, in degrees. */
  @property({ type: Number, attribute: 'roll-error' }) rollError = 0;

  /** Degrees a minute. The unit is minutes because at a docking a tenth of a degree a second already matters. */
  @property({ type: Number, attribute: 'pitch-rate' }) pitchRate = 0;

  /** Degrees a minute. */
  @property({ type: Number, attribute: 'yaw-rate' }) yawRate = 0;

  /** Degrees a minute. */
  @property({ type: Number, attribute: 'roll-rate' }) rollRate = 0;

  /** At this many degrees a minute the arc beside an axis turns yellow. */
  @property({ type: Number, attribute: 'caution-rate' }) cautionRate = 60;

  /** Degrees the blue ring is to the right of straight ahead: where you are going, or the way the craft is moving. Leave both off for none. */
  @property({ type: Number, attribute: 'target-right' }) targetRight?: number;

  /** Degrees the blue ring is above straight ahead. */
  @property({ type: Number, attribute: 'target-up' }) targetUp?: number;

  /** Degrees to the right of straight ahead to the sun, which blinds a camera. Leave both off when it doesn't matter. */
  @property({ type: Number, attribute: 'sun-right' }) sunRight?: number;

  /** Degrees above straight ahead to the sun. */
  @property({ type: Number, attribute: 'sun-up' }) sunUp?: number;

  /** Meters to the thing you are flying to. With it the ring shows how far that is. */
  @property({ type: Number }) range?: number;

  /** The same distance from a second sensor, in smaller type under the first. Two that disagree are the first sign that one is wrong. */
  @property({ type: Number, attribute: 'second-range' }) secondRange?: number;

  /** How fast the distance changes, in meters a second. Below zero you are getting closer. */
  @property({ type: Number, attribute: 'range-rate' }) rangeRate?: number;

  /** The same speed from a second sensor. */
  @property({ type: Number, attribute: 'second-range-rate' }) secondRangeRate?: number;

  /** The field steps in from both sides, so a scale stands beside it: speed in `left` and altitude in `right`. For a launch. */
  @property({ type: Boolean, reflect: true }) waist = false;

  /** How far the view is zoomed in. At 2, which is for docking, a degree is twice as long and the scales have a figure every 2°. */
  @property({ type: Number }) zoom = 1;

  /** The scales, the arcs and the marks glide. The craft comes in at its own attitude, and only the arcs and the errors start from zero. */
  private readonly glide = new Glide<Shape>(this, { pitchError: 0, yawError: 0, pitchRate: 0, yawRate: 0, rollRate: 0 }, ['pitch', 'yaw', 'roll', 'targetRight', 'sunRight']);
  private drawn = {} as Record<Shape, number>;

  private scale(axis: 'pitch' | 'yaw'): SVGTemplateResult[] {
    const center = this.drawn[axis];
    const place = (value: number) => {
      const off = axis === 'pitch' ? value - center : turn(center, value);
      return axis === 'pitch' ? project(0, off, this.drawn.roll, this.drawn.zoom) : project(off, 0, this.drawn.roll, this.drawn.zoom);
    };
    // Twice as close there is room for twice as many.
    const [half, step] = this.zoom >= 2 ? [12, 2] : [24, 4];
    // The numbers near the ring and the reticle are left out: the readouts are there.
    const hidden = (r: number) => r < 74 || (r > 180 && r < RING + 34);
    const out: SVGTemplateResult[] = [];
    // Dim beside the ring and bright at the edge, so the scale never competes with the readouts.
    const glow = (r: number) => (r < RING ? (r < 150 ? 0.4 : 0.22) : n2(Math.min(1, Math.max(0.35, (r - RING) / 150))));
    const wrap = (value: number) => (axis === 'yaw' ? turn(0, value) : value);
    for (const value of marks(center, half, step)) {
      const p = place(value);
      if (!p) continue;
      const r = Math.hypot(...p);
      if (hidden(r) || Math.abs(p[0]) > W || Math.abs(p[1]) > H) continue;
      out.push(svg`<text opacity=${glow(r)} x=${n(p[0])} y=${n(p[1] + 5.6)}>${fixed(wrap(value))}</text>`);
    }
    for (const value of marks(center, half, step, step / 2)) {
      const p = place(value);
      if (!p) continue;
      const r = Math.hypot(...p);
      if (r < 64 || (r > 122 && r < RING + 26)) continue;
      if (axis === 'yaw' && r < RING) continue;
      const back = wrap(value) > 0;
      // Drawn pointing down or right, which is the way to zero from above it and from the left of it.
      const flip = axis === 'pitch' ? !back : back;
      out.push(
        svg`<path opacity=${glow(r)} d=${CHEVRON[axis]} transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(-this.drawn.roll + (flip ? 180 : 0))})"/>`,
      );
    }
    return out;
  }

  /** The arc that grows out of a notch, in the direction the craft is turning. */
  private worm(axis: number, name: 'rollRate' | 'pitchRate' | 'yawRate') {
    const rate = axis ? -this.drawn[name] : this.drawn[name];
    const length = Math.min(HEAVY + 12, Math.abs(rate) * WORM);
    if (length < 0.2) return nothing;
    const way = Math.sign(rate);
    const from = axis + way * (NOTCH + 0.6);
    return svg`<path class="worm ${Math.abs(this[name]) >= this.cautionRate ? 'fast' : ''}" d=${arc(0, 0, RING - 5, from, from + way * length)}/>`;
  }

  /** Something that is out there in a direction. Out of view, it waits on the rim and points the way. */
  private marker(name: 'target' | 'sun', right: number | undefined, up: number | undefined, shape: SVGTemplateResult) {
    if (right === undefined || up === undefined) return nothing;
    const [x0, y0] = [this.drawn[`${name}Right`], this.drawn[`${name}Up`]];
    const p = project(x0, y0, this.drawn.roll, this.drawn.zoom);
    const far = !p || Math.hypot(...p) > RING - 40;
    const angle = p ? Math.atan2(p[1], p[0]) : Math.atan2(-y0, x0);
    const [x, y] = far ? [RIM * Math.cos(angle), RIM * Math.sin(angle)] : p;
    return svg`<g class=${name} transform="translate(${n(x)} ${n(y)})">
      ${shape}${far ? svg`<path class="solid" d="M24 -10L36 0L24 10A26 26 0 0 0 24 -10Z" transform="rotate(${n((angle * 180) / Math.PI)})"/>` : nothing}
    </g>`;
  }

  /** How far and how fast, at the foot of the ring on both sides, each with the second sensor under it. */
  private distance() {
    const block = (x: number, name: string, unit: string, values: Array<number | undefined>, write: (value: number) => string) => {
      if (values[0] === undefined) return nothing;
      const [first, second] = values;
      return svg`<text class="name" x=${x} y="144.4">${name}</text><text x=${x} y="168">${write(first)} ${unit}</text>${second === undefined ? nothing : svg`<text class="second" x=${x} y="188">${write(second)} ${unit}</text>`}`;
    };
    return svg`<g class="far">${block(-190, 'RANGE', 'm', [this.range, this.secondRange], (value) => fixed(value, 2))}${block(190, 'RANGE RATE', 'm/s', [this.rangeRate, this.secondRangeRate], (value) => signed(value, 2))}</g>`;
  }

  private readings(x: number, y: number, error: number, rate: number) {
    return svg`<text class="error" x=${x} y=${y}>${fixed(error, 1)}°</text><text class="rate" x=${x} y=${y + 17.4}>${fixed(rate, 1)}°/m</text>`;
  }

  private get said() {
    const axis = (name: string, value: number, error: number, rate: number) =>
      `${name} ${fixed(value, 1)} degrees, ${fixed(error, 1)} off, turning ${fixed(rate, 1)} degrees a minute`;
    const far = this.range === undefined ? '' : ` ${fixed(this.range, 2)} meters away${this.rangeRate === undefined ? '' : `, ${this.rangeRate > 0 ? 'moving away' : 'getting closer'} at ${fixed(Math.abs(this.rangeRate), 2)} meters a second`}.`;
    return `Attitude. ${axis('Pitch', this.pitch, this.pitchError, this.pitchRate)}. ${axis('Yaw', this.yaw, this.yawError, this.yawRate)}. ${axis('Roll', this.roll, this.rollError, this.rollRate)}.${far}`;
  }

  protected override render() {
    const { pitch, yaw, roll, pitchError, yawError, pitchRate, yawRate, rollRate } = this;
    this.drawn = this.glide.to({ pitch, yaw, roll, pitchError, yawError, pitchRate, yawRate, rollRate, targetRight: this.targetRight ?? Number.NaN, targetUp: this.targetUp ?? Number.NaN, sunRight: this.sunRight ?? Number.NaN, sunUp: this.sunUp ?? Number.NaN, zoom: this.zoom });
    const tilt = `rotate(${n(-this.drawn.roll)})`;
    // The errors are measured on the craft's own axes, so this mark doesn't lean with the horizon.
    const wanted = project(this.drawn.yawError, this.drawn.pitchError, 0, this.drawn.zoom);
    const reach = wanted ? Math.hypot(...wanted) : 0;
    // Close to a port the picture is what you steer by, so the ring darkens it less, and the numbers carry a dark edge of their own.
    const shade = 0.92 - 0.4 * Math.min(1, Math.max(0, this.drawn.zoom - 1));
    const held = wanted && reach > 246 ? wanted.map((v) => (v * 246) / reach) : wanted;
    return html`${this.waist ? html`<div class="ground"></div>` : nothing}<div class="camera"><slot name="camera"></slot></div>
      <svg class="still" viewBox=${BOX} aria-hidden="true">
        ${svg`<defs>
          <radialGradient id="shade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r=${SHADE.at(-1)![0]}>
            ${SHADE.map(([r, dark]) => svg`<stop offset=${n2(r / SHADE.at(-1)![0])} stop-color="var(--spx-color-canvas)" stop-opacity=${n2(dark * shade)}/>`)}
          </radialGradient>
          <radialGradient id="edge" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="640">
            <stop offset=".39" stop-color="var(--spx-color-line-strong)" stop-opacity="0"/>
            <stop offset=".5" stop-color="var(--spx-color-line-strong)" stop-opacity=".25"/>
            <stop offset=".78" stop-color="var(--spx-color-line-strong)" stop-opacity=".85"/>
          </radialGradient>
          <linearGradient id="side" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-102" y2="102">
            ${[0, 0.52, 0.52, 0].map((clear, i) => svg`<stop offset=${[0, 0.3, 0.7, 1][i]} stop-color="var(--spx-color-line-strong)" stop-opacity=${clear}/>`)}
          </linearGradient>
        </defs>
        <g transform=${tilt}><path class="corners" d=${corners}/></g>
        <rect fill="url(#shade)" x=${-W} y=${-H} width=${W * 2} height=${H * 2}/>
        <g transform=${tilt}>
          ${EDGES.map(({ axis, side }) => svg`<path fill="none" stroke="url(#edge)" stroke-width="2.6" d=${edge(axis, side, NEAR, FAR)}/>`)}
          ${HORIZON.map(([name, d]) => svg`<path class=${name} d=${d}/>`)}
        </g>
        <path class="ring" d=${ring}/>
        <path class="heavy" d=${heavy}/>
        <path class="inner" d="${arc(0, 0, INNER, 58, 87.2)}L${INNER - 10} 0L${at(INNER, 92.8)}${arc(0, 0, INNER, 92.8, 122)}${arc(0, 0, INNER, 238, 267.2)}L${10 - INNER} 0L${at(INNER, 272.8)}${arc(0, 0, INNER, 272.8, 302)}"/>
        `}</svg>
      <svg class=${this.zoom > 1 ? 'close' : nothing} viewBox=${BOX} role="img" aria-label=${this.said}>
        ${svg`<g class="scale">${this.scale('pitch')}${this.scale('yaw')}</g>
        ${this.worm(0, 'rollRate')}${this.worm(90, 'pitchRate')}${this.worm(180, 'yawRate')}
        <text class="axis" x="0" y="-287.6">ROLL</text>
        <text class="axis" x="0" y="295.4">YAW</text>
        ${[...'PITCH'].map((letter, i) => svg`<text class="axis" x="290.4" y=${(i - 2) * 12.4 + 4.4}>${letter}</text>`)}
        ${[...'PYR'].map((letter, i) => svg`<text class="axis" x="-291" y=${(i - 1) * 22 + 4.8}>${letter}</text>`)}
        ${this.readings(0, -255.7, this.rollError, this.rollRate)}
        ${this.readings(232.5, 2.3, this.pitchError, this.pitchRate)}
        ${this.readings(0, 254.3, this.yawError, this.yawRate)}
        ${[this.pitch, this.yaw, this.roll].map((value, i) => svg`<text class="here" x="-218.5" y=${(i - 1) * 22 + 7}>${fixed(value, 1)}°</text>`)}
        ${this.waist ? svg`<path class="lozenge" d="M-4 -34L-34 -4Q-38 0 -34 4L-4 34Q0 38 4 34L34 4Q38 0 34 -4L4 -34Q0 -38 -4 -34Z"/>` : nothing}
        <g class="reticle"><circle r="25"/><path d="M-20 0H-6M6 0H20M0 -20V-6M0 6V20"/><circle r="1.2" fill="currentColor"/></g>
        ${held ? svg`<path class="mark" d=${MARK} transform="translate(${n(held[0]!)} ${n(held[1]!)})"/>` : nothing}
        ${this.distance()}
        ${this.marker('sun', this.sunRight, this.sunUp, svg`<circle r="25"/><circle r="10.8"/><path d=${RAYS}/>`)}
        ${this.marker('target', this.targetRight, this.targetUp, svg`<circle r="25"/><circle r="15.5"/><path class="solid" d="M-5 -4H5L0 4.5Z"/>`)}`}
      </svg>
      ${this.waist
        ? html`<svg class="ridge" viewBox=${BOX} aria-hidden="true"><path d=${RIDGE}/></svg>
            <div class="side left"><slot name="left"></slot></div>
            <div class="side right"><slot name="right"></slot></div>`
        : nothing}
      <div class="corner tl"><slot name="top-left"></slot></div>
      <div class="corner tr"><slot name="top-right"></slot></div>
      <div class="corner bl"><slot name="bottom-left"></slot></div>
      <div class="corner br"><slot name="bottom-right"></slot></div>
      <div class="chip mode"><slot name="mode"></slot></div>
      <div class="chip frame"><slot name="frame"></slot></div>
      <div class="chip view"><slot name="view"></slot></div>`;
  }
}

define('spx-forward-view', SpxForwardView);

declare global {
  interface HTMLElementTagNameMap {
    'spx-forward-view': SpxForwardView;
  }
}
