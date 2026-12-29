import { css, html, nothing, svg, type SVGTemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, QdElement, u } from '../base.ts';
import { fixed } from '../flight/format.ts';
import { arc, band, polar } from '../flight/geometry.ts';
import { marks, project, turn } from '../flight/projection.ts';
import { shape } from '../tokens/index.ts';

/** Half the field, and the ring, in display px. */
const W = 637.5;
const H = 457.5;
const RING = 290;
/** A notch cuts this many degrees either side of its axis, and dips this far in. */
const NOTCH = 8;
const DIP = 14;
/** The heavy part of the ring reaches this far from an axis. */
const HEAVY = 31;
/** 123.4°/m draws 14.3° of worm in the photograph, so one degree a minute is this much arc. */
const WORM = 0.116;
/** The target rides here when it is outside the ring. */
const RIM = 336;

const BOX = `${-W} ${-H} ${W * 2} ${H * 2}`;

const n = (value: number) => Number(value.toFixed(1));
const n2 = (value: number) => Number(value.toFixed(2));
const at = (r: number, degrees: number) => polar(0, 0, r, degrees).map(n).join(' ');

const AXES = [0, 90, 180, 270] as const;

/** The dip in the ring that holds an axis name: down the side, along the bottom, back up. */
const notch = (axis: number): string => {
  const inner = NOTCH - 2.4;
  const floor = (RING - DIP) / Math.cos((inner * Math.PI) / 180);
  return `M${at(RING, axis - NOTCH)}L${at(floor, axis - inner)}L${at(floor, axis + inner)}L${at(RING, axis + NOTCH)}`;
};

const ring = AXES.map((axis) => arc(0, 0, RING, axis + NOTCH, axis + 90 - NOTCH)).join('');
const heavy = AXES.map((axis) => `${arc(0, 0, RING, axis + NOTCH, axis + HEAVY)}${notch(axis)}${arc(0, 0, RING, axis - HEAVY, axis - NOTCH)}`).join('');

/**
 * The edges of the two corridors the scales run in. They open by 0.128 px for every px away from the center, measured at
 * the ring and at the edge of the field in two frames.
 */
const corridor = (d: number) => 76 + 0.128 * d;
const EDGES = AXES.flatMap((axis) => [-1, 1].map((side) => ({ axis, side })));
const edge = ({ axis, side }: (typeof EDGES)[number]): string => {
  const far = 900;
  const rad = (axis * Math.PI) / 180;
  const p = (d: number) => {
    const across = corridor(d) * side;
    return `${n(d * Math.sin(rad) + across * Math.cos(rad))} ${n(-d * Math.cos(rad) + across * Math.sin(rad))}`;
  };
  return `M${p(RING + 24)}L${p(far)}`;
};
/** The four corners between the corridors, which sit a step lighter. */
const corners = AXES.map((axis) => {
  const [a, b] = [45 + axis - 22, 45 + axis + 22];
  const far = 900;
  const side = (base: number, sign: number, d: number) => {
    const rad = (base * Math.PI) / 180;
    const across = corridor(d) * sign;
    return `${n(d * Math.sin(rad) + across * Math.cos(rad))} ${n(-d * Math.cos(rad) + across * Math.sin(rad))}`;
  };
  return `M${side(axis, 1, RING + 24)}L${side(axis, 1, far)}L${side(axis + 90, -1, far)}L${side(axis + 90, -1, RING + 24)}A${RING + 40} ${RING + 40} 0 0 0 ${at(RING + 40, b)}L${at(RING + 40, a)}Z`;
}).join('');

/** Chevrons point the way back to zero. */
const CHEVRON = {
  // Along the pitch scale: a flat tip, pointing down.
  pitch: 'M-43 -11L-22 11H22L43 -11',
  // Along the yaw scale, pointing right.
  yaw: 'M-17 -28L17 0L-17 28',
};

const MARK = 'M-21 5.5H-11L-4 0L0 -3.4L4 0L11 5.5H21';

/**
 * The view out of the front, with the craft's attitude around it. Green is how far off you are, blue is how fast that is
 * changing, white is where you are. When the green and the blue numbers are near zero there is nothing to do.
 *
 * @element qd-forward-view
 * @slot camera - A video or a picture behind everything. The ring darkens it so the numbers read over anything.
 * @slot top-left - An instrument, 250 display px across: `qd-gauge` with `look="well"`.
 * @slot top-right - An instrument: `qd-thrusters`.
 * @slot bottom-left - An instrument: `qd-attitude-ball`.
 * @slot bottom-right - An instrument: `qd-docking-ring`.
 * @slot mode - A `qd-chip` at the top of the pitch scale.
 * @slot frame - A `qd-chip` lower left of the ring.
 * @slot view - A `qd-chip` lower right of the ring.
 */
export class QdForwardView extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        position: relative;
        display: block;
        width: ${u(1275)};
        height: ${u(915)};
        overflow: hidden;
        border-radius: ${u(shape.well)};
        background: ${c('field')};
        isolation: isolate;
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
        font-family: var(--qd-font-family, 'Lato', sans-serif);
        font-variant-numeric: lining-nums tabular-nums;
      }
      /* The ground, the ring and the corridors change only with the roll. On a layer of their own they are not painted again for every number. */
      .still {
        will-change: transform;
      }
      .corners {
        fill: ${c('raised')};
        opacity: 0.34;
      }
      .outer {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: 1.4;
        opacity: 0.5;
      }
      .outer.lit {
        stroke-width: 2.4;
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
        stroke: ${c('line-strong')};
        stroke-width: 1.6;
        opacity: 0.55;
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
        font-size: 16px;
        text-anchor: middle;
      }
      .error {
        fill: ${c('nominal')};
        font-size: 20px;
        text-anchor: middle;
      }
      .rate {
        fill: ${c('rate')};
        font-size: 16px;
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
        transition: stroke ${m('change')} linear;
      }
      .worm.fast {
        stroke: ${c('caution')};
      }
      .reticle {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 2;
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
      .target .solid {
        fill: ${c('rate')};
        stroke: none;
      }
      .rim {
        fill: none;
        stroke: ${c('line')};
        stroke-width: 2;
        opacity: 0.35;
      }
      .corner {
        position: absolute;
        display: grid;
        place-items: center;
        width: ${u(250)};
        height: ${u(250)};
      }
      .tl {
        inset: ${u(13)} auto auto ${u(17)};
      }
      .tr {
        inset: ${u(13)} ${u(17)} auto auto;
      }
      .bl {
        inset: auto auto ${u(7)} ${u(17)};
      }
      .br {
        inset: auto ${u(17)} ${u(7)} auto;
      }
      .chip {
        position: absolute;
        left: 50%;
        transform: translate(-50%, -50%);
      }
      .chip.mode {
        top: ${u(48)};
      }
      .chip.frame {
        top: ${u(866)};
        margin-left: ${u(-263)};
      }
      .chip.view {
        top: ${u(866)};
        margin-left: ${u(263)};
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

  /** Degrees to the right of straight ahead to the thing you are flying to. Leave both off when there is none. */
  @property({ type: Number, attribute: 'target-right' }) targetRight?: number;

  /** Degrees above straight ahead to the thing you are flying to. */
  @property({ type: Number, attribute: 'target-up' }) targetUp?: number;

  private scale(axis: 'pitch' | 'yaw'): SVGTemplateResult[] {
    const center = axis === 'pitch' ? this.pitch : this.yaw;
    const place = (value: number) => {
      const off = axis === 'pitch' ? value - center : turn(center, value);
      return axis === 'pitch' ? project(0, off, this.roll) : project(off, 0, this.roll);
    };
    // The numbers near the ring and the reticle are left out: the readouts are there.
    const hidden = (r: number) => r < 74 || (r > 176 && r < RING + 34);
    const out: SVGTemplateResult[] = [];
    // Dim beside the ring and bright at the edge, so the scale never competes with the readouts.
    const glow = (r: number) => (r < RING ? 0.4 : n2(Math.min(1, Math.max(0.35, (r - RING) / 150))));
    const wrap = (value: number) => (axis === 'yaw' ? turn(0, value) : value);
    for (const value of marks(center, 24, 4)) {
      const p = place(value);
      if (!p) continue;
      const r = Math.hypot(...p);
      if (hidden(r) || Math.abs(p[0]) > W || Math.abs(p[1]) > H) continue;
      out.push(svg`<text opacity=${glow(r)} x=${n(p[0])} y=${n(p[1] + 5.6)}>${fixed(wrap(value))}</text>`);
    }
    for (const value of marks(center, 24, 4, 2)) {
      const p = place(value);
      if (!p) continue;
      const r = Math.hypot(...p);
      if (r < 64 || (r > 122 && r < RING + 26)) continue;
      if (axis === 'yaw' && r < RING) continue;
      const back = wrap(value) > 0;
      // Drawn pointing down or right, which is the way to zero from above it and from the left of it.
      const flip = axis === 'pitch' ? !back : back;
      out.push(
        svg`<path opacity=${glow(r)} d=${CHEVRON[axis]} transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(-this.roll + (flip ? 180 : 0))})"/>`,
      );
    }
    return out;
  }

  /** The arc that grows out of a notch, in the direction the craft is turning. */
  private worm(axis: number, rate: number) {
    const length = Math.min(HEAVY + 12, Math.abs(rate) * WORM);
    if (length < 0.2) return nothing;
    const way = Math.sign(rate);
    const from = axis + way * (NOTCH + 0.6);
    return svg`<path class="worm ${Math.abs(rate) >= this.cautionRate ? 'fast' : ''}" d=${arc(0, 0, RING - 5, from, from + way * length)}/>`;
  }

  private target() {
    if (this.targetRight === undefined || this.targetUp === undefined) return nothing;
    const p = project(this.targetRight, this.targetUp, this.roll);
    const far = !p || Math.hypot(...p) > RING - 40;
    // Out of view, it waits on the rim and points the way.
    const angle = p ? Math.atan2(p[1], p[0]) : Math.atan2(-this.targetUp, this.targetRight);
    const [x, y] = far ? [RIM * Math.cos(angle), RIM * Math.sin(angle)] : p;
    return svg`<g class="target" transform="translate(${n(x)} ${n(y)})">
      <circle r="25"/><circle r="15.5"/><path class="solid" d="M-5 -4H5L0 4.5Z"/>
      ${far ? svg`<path class="solid" d="M24 -10L36 0L24 10A26 26 0 0 0 24 -10Z" transform="rotate(${n((angle * 180) / Math.PI)})"/>` : nothing}
    </g>`;
  }

  private readings(x: number, y: number, error: number, rate: number) {
    return svg`<text class="error" x=${x} y=${y}>${fixed(error, 1)}°</text><text class="rate" x=${x} y=${y + 18}>${fixed(rate, 1)}°/m</text>`;
  }

  private get said() {
    const axis = (name: string, value: number, error: number, rate: number) =>
      `${name} ${fixed(value, 1)} degrees, ${fixed(error, 1)} off, turning ${fixed(rate, 1)} degrees a minute`;
    return `Attitude. ${axis('Pitch', this.pitch, this.pitchError, this.pitchRate)}. ${axis('Yaw', this.yaw, this.yawError, this.yawRate)}. ${axis('Roll', this.roll, this.rollError, this.rollRate)}.`;
  }

  protected override render() {
    const tilt = `rotate(${n(-this.roll)})`;
    // The errors are measured on the craft's own axes, so this mark doesn't lean with the horizon.
    const wanted = project(this.yawError, this.pitchError);
    const reach = wanted ? Math.hypot(...wanted) : 0;
    const held = wanted && reach > 246 ? wanted.map((v) => (v * 246) / reach) : wanted;
    return html`<div class="camera"><slot name="camera"></slot></div>
      <svg class="still" viewBox=${BOX} aria-hidden="true">
        ${svg`<defs>
          <radialGradient id="shade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="780">
            <stop offset="0" stop-color="var(--qd-color-well)" stop-opacity=".78"/>
            <stop offset=".045" stop-color="var(--qd-color-surface)" stop-opacity=".72"/>
            <stop offset=".1" stop-color="var(--qd-color-raised)" stop-opacity=".62"/>
            <stop offset=".16" stop-color="var(--qd-color-field)" stop-opacity=".72"/>
            <stop offset=".25" stop-color="var(--qd-color-well)" stop-opacity=".84"/>
            <stop offset=".39" stop-color="var(--qd-color-well)" stop-opacity=".8"/>
            <stop offset=".46" stop-color="var(--qd-color-well)" stop-opacity=".5"/>
            <stop offset=".62" stop-color="var(--qd-color-bar)" stop-opacity=".2"/>
            <stop offset="1" stop-color="var(--qd-color-bar)" stop-opacity=".05"/>
          </radialGradient>
          <radialGradient id="edge" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="640">
            <stop offset=".5" stop-color="var(--qd-color-line-strong)" stop-opacity=".18"/>
            <stop offset=".8" stop-color="var(--qd-color-line-strong)" stop-opacity=".78"/>
          </radialGradient>
        </defs>
        <g transform=${tilt}><path class="corners" d=${corners}/></g>
        <rect fill="url(#shade)" x=${-W} y=${-H} width=${W * 2} height=${H * 2}/>
        <g transform=${tilt}>
          ${EDGES.map((e) => svg`<path stroke="url(#edge)" stroke-width="2" d=${edge(e)}/>`)}
          ${[0, 180].map((base) =>
            [-1, 1].map(
              (side) => svg`<path class="band" d=${side > 0 ? band(0, 0, 296, 318, base + 22, base + 53) : band(0, 0, 296, 318, base - 53, base - 22)}/>
              <path class="outer lit" d="M${at(294, base + side * 53)}L${at(320, base + side * 53)}"/>
              <path class="outer lit" d=${side > 0 ? arc(0, 0, 328, base + 21, base + 43) : arc(0, 0, 328, base - 43, base - 21)}/>
              <path class="outer" d=${side > 0 ? arc(0, 0, 328, base + 43, base + 67) : arc(0, 0, 328, base - 67, base - 43)}/>`,
            ),
          )}
        </g>
        <path class="ring" d=${ring}/>
        <path class="heavy" d=${heavy}/>
        <path class="inner" d="${arc(0, 0, 182, 58, 87)}L172 0L${at(182, 93)}${arc(0, 0, 182, 93, 122)}${arc(0, 0, 182, 238, 267)}L-172 0L${at(182, 273)}${arc(0, 0, 182, 273, 302)}"/>
        `}</svg>
      <svg viewBox=${BOX} role="img" aria-label=${this.said}>
        ${svg`<g class="scale">${this.scale('pitch')}${this.scale('yaw')}</g>
        ${this.worm(0, this.rollRate)}${this.worm(90, -this.pitchRate)}${this.worm(180, -this.yawRate)}
        <text class="axis" x="0" y="-279">ROLL</text>
        <text class="axis" x="0" y="288">YAW</text>
        ${[...'PITCH'].map((letter, i) => svg`<text class="axis" x="285" y=${(i - 2) * 12.4 + 4.4}>${letter}</text>`)}
        ${[...'PYR'].map((letter, i) => svg`<text class="axis" x="-284.5" y=${(i - 1) * 21 + 4.4}>${letter}</text>`)}
        ${this.readings(0, -243, this.rollError, this.rollRate)}
        ${this.readings(233, 0, this.pitchError, this.pitchRate)}
        ${this.readings(0, 236, this.yawError, this.yawRate)}
        ${[this.pitch, this.yaw, this.roll].map((value, i) => svg`<text class="here" x="-212" y=${(i - 1) * 21 + 5.6}>${fixed(value, 1)}°</text>`)}
        <g class="reticle"><circle r="25"/><path d="M-20 0H-6M6 0H20M0 -20V-6M0 6V20"/><circle r="1.2" fill="currentColor"/></g>
        ${held ? svg`<path class="mark" d=${MARK} transform="translate(${n(held[0]!)} ${n(held[1]!)})"/>` : nothing}
        ${this.target()}`}
      </svg>
      <div class="corner tl"><slot name="top-left"></slot></div>
      <div class="corner tr"><slot name="top-right"></slot></div>
      <div class="corner bl"><slot name="bottom-left"></slot></div>
      <div class="corner br"><slot name="bottom-right"></slot></div>
      <div class="chip mode"><slot name="mode"></slot></div>
      <div class="chip frame"><slot name="frame"></slot></div>
      <div class="chip view"><slot name="view"></slot></div>`;
  }
}

define('qd-forward-view', QdForwardView);

declare global {
  interface HTMLElementTagNameMap {
    'qd-forward-view': QdForwardView;
  }
}
