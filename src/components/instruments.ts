import { css, html, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, QdElement, u } from '../base.ts';
import { fixed } from '../flight/format.ts';
import { arc, band, facing, onSphere, polar } from '../flight/geometry.ts';
import { project } from '../flight/projection.ts';

const n = (value: number) => Number(value.toFixed(2));

/** The dark disc the corner instruments of the Forward View share. */
const well = css`
  :host {
    display: block;
    flex: none;
    width: ${u(248)};
    aspect-ratio: 1;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
    font-family: var(--qd-font-family, 'Lato', sans-serif);
  }
  .disc {
    fill: ${c('well')};
    stroke: ${c('line-soft')};
    stroke-width: 1.4;
  }
  .drawn {
    fill: none;
    stroke: ${c('line')};
    stroke-width: 1.5;
    opacity: 0.7;
  }
`;

const TICKS = Array.from({ length: 60 }, (_, i) => {
  const [x0, y0] = polar(0, 0, 108, i * 6);
  const [x1, y1] = polar(0, 0, 117, i * 6);
  return `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`;
}).join('');
const BALL = 102;

/**
 * The craft inside a globe of directions. The light half is up. The figures are tens of degrees, so 3 is 30°.
 *
 * @element qd-attitude-ball
 */
export class QdAttitudeBall extends QdElement {
  static override styles = [
    ...QdElement.styles,
    well,
    css`
      .ticks {
        stroke: ${c('line')};
        stroke-width: 3.4;
      }
      .sky {
        fill: #a9b9e0;
      }
      .ground {
        fill: ${c('canvas')};
      }
      .grid {
        fill: none;
        stroke: ${c('canvas')};
        stroke-width: 0.9;
        opacity: 0.28;
      }
      .grid.low {
        stroke: ${c('text-soft')};
        opacity: 0.2;
      }
      text {
        fill: ${c('text')};
        font-size: 15px;
        font-weight: 700;
        text-anchor: middle;
      }
      .reticle {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 1.4;
        opacity: 0.6;
      }
      .mark {
        fill: none;
        stroke: ${c('nominal')};
        stroke-width: 3;
      }
    `,
  ];

  /** Degrees above the horizon. */
  @property({ type: Number }) pitch = 0;

  /** Degrees to the right of the reference. */
  @property({ type: Number }) yaw = 0;

  /** Degrees clockwise. */
  @property({ type: Number }) roll = 0;

  /** How far pitch is from where it should be. Places the green mark. */
  @property({ type: Number, attribute: 'pitch-error' }) pitchError = 0;

  /** How far yaw is from where it should be. */
  @property({ type: Number, attribute: 'yaw-error' }) yawError = 0;

  /** The half of the ball above the horizon, as one shape: the edge of the disc, then the horizon back across it. */
  private sky() {
    const turnTo = facing(this.pitch, 0, -this.roll);
    const points: string[] = [];
    let first: [number, number] | undefined;
    let last: [number, number] | undefined;
    for (let longitude = -180; longitude <= 180; longitude += 4) {
      const [x, y, z] = turnTo(onSphere(0, longitude));
      if (z < 0) continue;
      last = [x * BALL, -y * BALL];
      first ??= last;
      points.push(`${n(last[0])} ${n(last[1])}`);
    }
    if (!first || !last) return this.pitch < 0 ? '' : `M${-BALL} 0A${BALL} ${BALL} 0 1 1 ${BALL} 0A${BALL} ${BALL} 0 1 1 ${-BALL} 0Z`;
    // The disc's edge joins the two ends of the horizon on the side that is up.
    return `M${points.join('L')}A${BALL} ${BALL} 0 ${this.pitch < 0 ? 0 : 1} 0 ${n(first[0])} ${n(first[1])}Z`;
  }

  private parallel(latitude: number) {
    const turnTo = facing(this.pitch, 0, -this.roll);
    let d = '';
    let drawing = false;
    for (let longitude = -92; longitude <= 92; longitude += 4) {
      const [x, y, z] = turnTo(onSphere(latitude, longitude));
      if (z < 0.05) {
        drawing = false;
        continue;
      }
      d += `${drawing ? 'L' : 'M'}${n(x * BALL)} ${n(-y * BALL)}`;
      drawing = true;
    }
    return d;
  }

  private figures() {
    const turnTo = facing(this.pitch, this.yaw, -this.roll);
    const out = [];
    for (const latitude of [-60, -30, 30, 60])
      for (let longitude = -180; longitude < 180; longitude += 30) {
        if (Math.abs(latitude) === 60 && longitude % 60) continue;
        const [x, y, z] = turnTo(onSphere(latitude, longitude));
        if (z < 0.24) continue;
        out.push(svg`<text x=${n(x * BALL)} y=${n(-y * BALL + 5)} opacity=${n(Math.min(1, (z - 0.2) * 2))}>${fixed(latitude / 10)}</text>`);
      }
    return out;
  }

  protected override render() {
    const mark = project(this.yawError, this.pitchError) ?? [0, 0];
    // The ball shows 90° where the ring shows 21°, so the mark moves far less here.
    const k = BALL / 1600;
    return html`<svg viewBox="-124 -124 248 248" role="img" aria-label="Attitude ball. Pitch ${fixed(this.pitch, 1)}, yaw ${fixed(this.yaw, 1)}, roll ${fixed(this.roll, 1)} degrees.">
      ${svg`<defs><radialGradient id="shine" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#04071a" stop-opacity="0"/><stop offset="1" stop-color="#04071a" stop-opacity=".38"/></radialGradient></defs>
      <circle class="disc" r="123"/><path class="ticks" d=${TICKS}/>
      <circle class="ground" r=${BALL}/><path class="sky" d=${this.sky()}/>
      ${[30, 60].map((latitude) => svg`<path class="grid" d=${this.parallel(latitude)}/>`)}
      ${[-30, -60].map((latitude) => svg`<path class="grid low" d=${this.parallel(latitude)}/>`)}
      <circle fill="url(#shine)" r=${BALL}/>
      ${this.figures()}
      <circle class="reticle" r="30"/>
      <path class="mark" d="M-17 4H-8L0 -4L8 4H17" transform="translate(${n(mark[0] * k)} ${n(mark[1] * k)})"/>`}
    </svg>`;
  }
}

define('qd-attitude-ball', QdAttitudeBall);

/** The sixteen thrusters: four in front, and four pods of three. The names are ours. */
export const THRUSTERS = ['f1', 'f2', 'f3', 'f4', 'a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3', 'd1', 'd2', 'd3'] as const;

const JETS: ReadonlyArray<readonly [string, number, number, number]> = [
  ['f1', -16, -14, 6.4],
  ['f2', 16, -14, 6.4],
  ['f3', 16, 14, 6.4],
  ['f4', -16, 14, 6.4],
  ...(['a', 'b', 'c', 'd'] as const).flatMap((pod, i) => {
    // Pod a is upper right, and the rest follow clockwise.
    const [sx, sy] = [[1, -1], [1, 1], [-1, 1], [-1, -1]][i] as [number, number];
    return [
      [`${pod}1`, 30 * sx, 59 * sy, 4],
      [`${pod}2`, 46 * sx, 45 * sy, 6.4],
      [`${pod}3`, 61 * sx, 30 * sy, 4],
    ] as const;
  }),
];

const HULL = `${[45, 135, 225, 315].map((a) => band(0, 0, 90, 104, a - 24, a + 24)).join('')}${arc(0, 0, 88, 0, 180)}${arc(0, 0, 88, 180, 360)}${arc(0, 0, 84, 0, 180)}${arc(0, 0, 84, 180, 360)}`;

/**
 * Which thrusters are firing, seen from the front. A quiet one is a dim dot, a firing one is white with a halo.
 *
 * @element qd-thrusters
 */
export class QdThrusters extends QdElement {
  static override styles = [
    ...QdElement.styles,
    well,
    css`
      .jet {
        fill: ${c('text-soft')};
        opacity: 0.75;
        transition:
          fill ${m('press')} linear,
          opacity ${m('press')} linear;
      }
      .jet.on {
        fill: ${c('text')};
        opacity: 1;
      }
      .halo {
        fill: ${c('rate')};
        opacity: 0;
        transition: opacity ${m('press')} linear;
      }
      .halo.on {
        opacity: 0.45;
      }
      .hull {
        fill: none;
        stroke: ${c('line-soft')};
        stroke-width: 1.4;
      }
    `,
  ];

  /** The names of the ones firing, with spaces between them: `f1` to `f4` in front, then `a1` to `d3` round the pods. */
  @property() firing = '';

  protected override render() {
    const on = new Set(this.firing.split(/\s+/).filter(Boolean));
    return html`<svg viewBox="-124 -124 248 248" role="img" aria-label=${on.size ? `Thrusters firing: ${[...on].join(', ')}` : 'Thrusters quiet'}>
      ${svg`<circle class="disc" r="123"/><path class="hull" d=${HULL}/><circle class="hull" r="36"/>
      ${JETS.map(([name, x, y, r]) => svg`<circle class="halo ${on.has(name) ? 'on' : ''}" cx=${x} cy=${y} r=${r * 2.1}/><circle class="jet ${on.has(name) ? 'on' : ''}" cx=${x} cy=${y} r=${r}/>`)}`}
    </svg>`;
  }
}

define('qd-thrusters', QdThrusters);

const PETAL = 'M-24 -79.5L-12 -55Q-10 -51 -6 -51H6Q10 -51 12 -55L24 -79.5A83 83 0 0 0 -24 -79.5Z';
const HOOKS = Array.from({ length: 12 }, (_, i) => polar(0, 0, 91, i * 30 + 15));

/**
 * The docking ring from the front: three petals that guide it in, twelve hooks that hold it.
 *
 * @element qd-docking-ring
 */
export class QdDockingRing extends QdElement {
  static override styles = [
    ...QdElement.styles,
    well,
    css`
      .petal {
        fill: ${c('bar')};
        stroke: ${c('line')};
        stroke-width: 1.6;
        transition: stroke ${m('change')} linear;
      }
      .hook {
        fill: ${c('well')};
        stroke: ${c('line')};
        stroke-width: 1.4;
        transition: fill ${m('change')} linear;
      }
      .hook.on {
        fill: ${c('rate')};
        stroke: ${c('rate')};
      }
      :host([state='contact']) .petal {
        stroke: ${c('rate')};
      }
      :host([state='latched']) .petal,
      :host([state='latched']) .held {
        stroke: ${c('nominal')};
        opacity: 1;
      }
    `,
  ];

  /** `open` has nothing in it. `contact` means the petals touch. `latched` means it is held. */
  @property({ reflect: true }) state: 'open' | 'contact' | 'latched' = 'open';

  /** How many of the twelve hooks are closed. */
  @property({ type: Number }) hooks = 0;

  protected override render() {
    const closed = Math.min(12, Math.max(0, this.hooks));
    return html`<svg viewBox="-124 -124 248 248" role="img" aria-label="Docking ring ${this.state}, ${closed} of 12 hooks closed">
      ${svg`<circle class="disc" r="123"/><circle class="drawn" r="99"/><circle class="drawn held" r="83"/>
      ${[0, 120, 240].map((a) => svg`<g transform="rotate(${a})"><path class="petal" d=${PETAL}/><path class="drawn" d="M-7 -70H7L4 -58H-4Z"/></g>`)}
      ${HOOKS.map(([x, y], i) => svg`<circle class="hook ${i < closed ? 'on' : ''}" cx=${n(x)} cy=${n(y)} r="3.4"/>`)}`}
    </svg>`;
  }
}

define('qd-docking-ring', QdDockingRing);

declare global {
  interface HTMLElementTagNameMap {
    'qd-attitude-ball': QdAttitudeBall;
    'qd-thrusters': QdThrusters;
    'qd-docking-ring': QdDockingRing;
  }
}
