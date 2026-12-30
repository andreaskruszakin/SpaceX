import { css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, SpxElement, u } from '../base.ts';
import { fixed } from '../flight/format.ts';
import { Glide } from '../glide.ts';
import { BALL, onBall } from '../flight/ball.ts';
import { polar } from '../flight/geometry.ts';
import { type Attitude, FOCAL, project } from '../flight/projection.ts';

const RAD = Math.PI / 180;
const n = (value: number) => Number(value.toFixed(2));
const steps = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** The dark disc the corner instruments of the Forward View share. */
const well = css`
  :host {
    display: block;
    flex: none;
    width: ${u(256)};
    aspect-ratio: 1;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
    font-family: var(--spx-font-family, 'Lato', sans-serif);
  }
  .disc {
    fill: ${c('well')};
    stroke: color-mix(in srgb, ${c('line')} 62%, ${c('field')});
    stroke-width: 2;
  }
  .drawn {
    fill: none;
    stroke: ${c('line')};
    stroke-width: 1.6;
    opacity: 0.62;
  }
  .plate {
    fill: ${c('bar')};
  }
`;

const TICKS = Array.from({ length: 48 }, (_, i) => {
  const [x0, y0] = polar(0, 0, 108.5, i * 7.5);
  const [x1, y1] = polar(0, 0, 117.5, i * 7.5);
  return `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`;
}).join('');

/**
 * What is written on the ball. Lines every 30° of pitch run between the two poles and lines every 30° of yaw go round
 * them. Yaw figures stand on their own line, halfway between two pitch lines. Pitch figures stand on the middle circle and
 * 45° either side of it.
 */
const PITCHES = steps(-150, 180, 30);
const BETWEEN = steps(-165, 165, 30);
const YAWS = [-60, -30, 30, 60] as const;

/**
 * The craft inside a ball of directions, with its poles at the sides. The light half is up. The figures are tens of
 * degrees, so 3 is 30°: large ones are pitch, small ones yaw.
 *
 * @element spx-attitude-ball
 */
export class SpxAttitudeBall extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    well,
    css`
      .ticks {
        stroke: ${c('line')};
        stroke-width: 3.4;
        opacity: 0.55;
      }
      .sky {
        fill: ${c('sky')};
      }
      .ground {
        fill: ${c('canvas')};
      }
      .grid {
        fill: none;
        stroke: ${c('canvas')};
        stroke-width: 1.2;
        opacity: 0.22;
      }
      .grid.half {
        stroke: ${c('text')};
        opacity: 0.18;
      }
      .grid.dash {
        stroke-width: 2.4;
      }
      text {
        fill: ${c('text')};
        text-anchor: middle;
        dominant-baseline: central;
      }
      .pitch {
        font-size: 18px;
        font-weight: 900;
      }
      .yaw {
        font-size: 12px;
        font-weight: 700;
      }
      .reticle {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 1.6;
        opacity: 0.42;
      }
      .mark {
        fill: none;
        stroke: ${c('nominal')};
        stroke-width: 3.4;
      }
    `,
  ];

  /** Degrees above the horizon, −180 to 180. */
  @property({ type: Number }) pitch = 0;

  /** Degrees to the right of the reference, −90 to 90. */
  @property({ type: Number }) yaw = 0;

  /** Degrees clockwise. */
  @property({ type: Number }) roll = 0;

  /** How far pitch is from where it should be. Places the green mark. */
  @property({ type: Number, attribute: 'pitch-error' }) pitchError = 0;

  /** How far yaw is from where it should be. */
  @property({ type: Number, attribute: 'yaw-error' }) yawError = 0;

  private readonly glide = new Glide(this, { pitch: 0, yaw: 0, roll: 0, pitchError: 0, yawError: 0 }, ['pitch', 'yaw', 'roll']);
  /** Where the ball is drawn. */
  private face: Attitude = { pitch: 0, yaw: 0, roll: 0 };

  /** A line through directions on the ball, broken where it goes behind. */
  private trace(points: ReadonlyArray<readonly [pitch: number, yaw: number]>) {
    let d = '';
    let drawing = false;
    for (const [pitch, yaw] of points) {
      const at = onBall(pitch, yaw, this.face);
      if (at) d += `${drawing ? 'L' : 'M'}${n(at[0])} ${n(at[1])}`;
      drawing = Boolean(at);
    }
    return d;
  }

  /** The half of the ball above the horizon: the pitch from 0° to 180° between the two poles. */
  private sky() {
    // The horizon is one great circle. It runs out from pole to pole at pitch 0° and back at 180°.
    const horizon = [...steps(-90, 90, 3).map((yaw) => [0, yaw] as const), ...steps(-87, 87, 3).map((yaw) => [180, -yaw] as const)];
    const at = horizon.map(([pitch, yaw]) => onBall(pitch, yaw, this.face));
    const start = at.findIndex((point, i) => point && !at.at(i - 1));
    const up = Math.cos(this.face.yaw * RAD) * Math.sin(this.face.pitch * RAD) > 0;
    const whole = `M${-BALL.radius} 0A${BALL.radius} ${BALL.radius} 0 1 1 ${BALL.radius} 0A${BALL.radius} ${BALL.radius} 0 1 1 ${-BALL.radius} 0Z`;
    if (start < 0) return up ? whole : '';
    const seen: Array<[number, number]> = [];
    for (let i = 0; at[(start + i) % at.length] && i < at.length; i++) seen.push(at[(start + i) % at.length]!);
    const [first, last] = [seen[0]!, seen.at(-1)!];
    // The ball's edge joins the two ends on the side that is up: the long way round when up is what you face.
    return `M${seen.map((point) => point.map(n).join(' ')).join('L')}A${BALL.radius} ${BALL.radius} 0 ${up ? 1 : 0} 0 ${n(first[0])} ${n(first[1])}Z`;
  }

  private figures() {
    const write = (name: string, pitch: number, yaw: number, value: number) => {
      const at = onBall(pitch, yaw, this.face);
      if (!at) return nothing;
      return svg`<text class=${name} x=${n(at[0])} y=${n(at[1])}>${fixed(value / 10)}</text>`;
    };
    return [
      ...PITCHES.flatMap((pitch) => [-45, 0, 45].map((yaw) => (pitch ? write('pitch', pitch, yaw, pitch) : nothing))),
      ...BETWEEN.flatMap((pitch) => YAWS.map((yaw) => write('yaw', pitch, yaw, yaw))),
    ];
  }

  protected override render() {
    const { pitch, yaw, roll, pitchError, yawError } = this;
    const drawn = this.glide.to({ pitch, yaw, roll, pitchError, yawError });
    this.face = drawn;
    const mark = project(drawn.yawError, drawn.pitchError) ?? [0, 0];
    // The ball shows 90° where the ring shows 21°, so the mark moves far less here.
    const k = BALL.radius / FOCAL;
    const round = (yaw: number) => this.trace(steps(-180, 180, 4).map((pitch) => [pitch, yaw] as const));
    const across = (pitch: number) => this.trace(steps(-90, 90, 4).map((yaw) => [pitch, yaw] as const));
    const dashes = BETWEEN.flatMap((pitch) => [-45, -15, 15, 45].map((yaw) => this.trace([-3, 3].map((off) => [pitch + off, yaw] as const)))).join('');
    return html`<svg viewBox="-128 -128 256 256" role="img" aria-label="Attitude ball. Pitch ${fixed(this.pitch, 1)}, yaw ${fixed(this.yaw, 1)}, roll ${fixed(this.roll, 1)} degrees.">
      ${svg`<defs>
        <radialGradient id="shine" cx=".5" cy=".29" r=".7">${[
          [0.2, 0],
          [0.5, 0.26],
          [0.67, 0.5],
          [0.85, 0.8],
          [1, 1],
        ].map(([at, dark]) => svg`<stop offset=${at} stop-color="var(--spx-color-canvas)" stop-opacity=${dark}/>`)}</radialGradient>
        <clipPath id="ball"><circle r=${BALL.seen}/></clipPath>
      </defs>
      <circle class="disc" r="126"/><path class="ticks" d=${TICKS}/>
      <g clip-path="url(#ball)">
        <circle class="ground" r=${BALL.radius}/><path class="sky" d=${this.sky()}/>
        <path class="grid" d="${YAWS.map(round).join('')}${PITCHES.filter((pitch) => pitch % 90).map(across).join('')}"/>
        <path class="grid half" d="${round(0)}${across(-90)}${across(90)}"/>
        <path class="grid dash" d=${dashes}/>
        ${this.figures()}
        <circle fill="url(#shine)" r=${BALL.radius}/>
      </g>
      <circle class="reticle" r="30"/>
      <path class="mark" d="M-17 1.6H-8.5L0 -4.6L8.5 1.6H17" transform="translate(${n(mark[0] * k)} ${n(mark[1] * k)})"/>`}
    </svg>`;
  }
}

define('spx-attitude-ball', SpxAttitudeBall);

/** The sixteen thrusters: four in front, and four pods of three. The names are ours. */
export const THRUSTERS = ['f1', 'f2', 'f3', 'f4', 'a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3', 'd1', 'd2', 'd3'] as const;

const JETS: ReadonlyArray<readonly [string, number, number, number]> = [
  ['f1', -15, -15, 5.4],
  ['f2', 15, -15, 5.4],
  ['f3', 15, 15, 5.4],
  ['f4', -15, 15, 5.4],
  ...(['a', 'b', 'c', 'd'] as const).flatMap((pod, i) => {
    // Pod a is upper right, and the rest follow clockwise.
    const [sx, sy] = [[1, -1], [1, 1], [-1, 1], [-1, -1]][i] as [number, number];
    return [
      [`${pod}1`, 31 * sx, 61 * sy, 3.4],
      [`${pod}2`, 46 * sx, 46 * sy, 5.4],
      [`${pod}3`, 61 * sx, 31 * sy, 3.4],
    ] as const;
  }),
];

const out = (r: number, a: number) => polar(0, 0, r, a).map(n).join(' ');
/** The craft's outline: a circle that steps out round each of the four pods, which sit 60° and 120° from the top. */
const HULL = `M${out(95, -37)}A95 95 0 0 1 ${out(95, 37)}${[
  [37, 82],
  [98, 143],
  [217, 262],
  [278, 323],
]
  .map(([from, to], i) => `${i ? `A95 95 0 0 1 ${out(95, from!)}` : ''}L${out(106, from! + 5)}A106 106 0 0 1 ${out(106, to! - 5)}L${out(95, to!)}`)
  .join('')}Z`;

/**
 * Which thrusters are firing, seen from the front. A quiet one is a dim dot, a firing one is white with a halo.
 *
 * @element spx-thrusters
 */
export class SpxThrusters extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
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
        /* It bursts out of the nozzle and dies down slower than it came. */
        transform: scale(0.5);
        transform-box: fill-box;
        transform-origin: center;
        transition:
          opacity ${m('change')} linear,
          transform ${m('change')} ${m('ease')};
      }
      .halo.on {
        opacity: 0.45;
        transform: none;
        transition-duration: ${m('press')};
      }
      .hull {
        fill: none;
        stroke: ${c('line-soft')};
        stroke-width: 1.6;
      }
      .hull.plate {
        fill: ${c('bar')};
      }
    `,
  ];

  /** The names of the ones firing, with spaces between them: `f1` to `f4` in front, then `a1` to `d3` round the pods. */
  @property() firing = '';

  protected override render() {
    const on = new Set(this.firing.split(/\s+/).filter(Boolean));
    return html`<svg viewBox="-128 -128 256 256" role="img" aria-label=${on.size ? `Thrusters firing: ${[...on].join(', ')}` : 'Thrusters quiet'}>
      ${svg`<circle class="disc" r="126"/><path class="hull plate" fill-rule="evenodd" d="${HULL}M0 -88A88 88 0 1 0 0 88A88 88 0 1 0 0 -88Z"/><circle class="hull" r="40.5"/>
      ${JETS.map(([name, x, y, r]) => svg`<circle class="halo ${on.has(name) ? 'on' : ''}" cx=${x} cy=${y} r=${r * 2.1}/><circle class="jet ${on.has(name) ? 'on' : ''}" cx=${x} cy=${y} r=${r}/>`)}`}
    </svg>`;
  }
}

define('spx-thrusters', SpxThrusters);

/** The inside of the ring, one line that dips toward the middle at each of the three petals. */
const PETALS = `${[0, 120, 240]
  .map((a, i) => {
    const [cx, cy, sx, sy, ex, ey] = [...polar(0, 0, 40.4, a - 13), ...polar(0, 0, 40.4, a + 13), ...polar(0, 0, 69.8, a + 27)] as const;
    return `${i ? `A69.8 69.8 0 0 1` : 'M'}${out(69.8, a - 27)}L${n(cx)} ${n(cy)}L${n(sx)} ${n(sy)}L${n(ex)} ${n(ey)}`;
  })
  .join('')}A69.8 69.8 0 0 1 ${out(69.8, -27)}Z`;
const HOOKS = Array.from({ length: 12 }, (_, i) => polar(0, 0, 81.2, i * 30));

/**
 * The docking ring from the front: three petals that guide it in, twelve hooks that hold it.
 *
 * @element spx-docking-ring
 */
export class SpxDockingRing extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    well,
    css`
      .guide {
        fill: ${c('well')};
        stroke: ${c('line')};
        stroke-width: 1.6;
        opacity: 0.8;
      }
      .petal {
        fill: ${c('well')};
        stroke: color-mix(in srgb, ${c('line')} 70%, ${c('well')});
        stroke-width: 1.8;
        stroke-linejoin: round;
      }
      .hook {
        fill: ${c('surface')};
        stroke: ${c('line-soft')};
        stroke-width: 1.4;
        transition: fill ${m('press')} linear;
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

  private readonly glide = new Glide(this, { closed: 0 });

  protected override render() {
    const closed = Math.min(12, Math.max(0, this.hooks));
    // They close one after another, and open the same way back.
    const drawn = Math.round(this.glide.to({ closed }).closed);
    return html`<svg viewBox="-128 -128 256 256" role="img" aria-label="Docking ring ${this.state}, ${closed} of 12 hooks closed">
      ${svg`<circle class="disc" r="126"/><circle class="drawn plate" r="88.1"/><circle class="drawn held" r="74.4"/>
      <path class="petal" d=${PETALS}/>
      ${[0, 120, 240].map((a) => svg`<path class="guide" transform="rotate(${a})" d="M-7 -56.5H7L4.5 -46.5H-4.5Z"/>`)}
      ${HOOKS.map(([x, y], i) => svg`<circle class="hook ${i < drawn ? 'on' : ''}" cx=${n(x)} cy=${n(y)} r="3.2"/>`)}`}
    </svg>`;
  }
}

define('spx-docking-ring', SpxDockingRing);

declare global {
  interface HTMLElementTagNameMap {
    'spx-attitude-ball': SpxAttitudeBall;
    'spx-thrusters': SpxThrusters;
    'spx-docking-ring': SpxDockingRing;
  }
}
