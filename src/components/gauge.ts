import { css, html, nothing, type PropertyValues, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, clamp, define, SpxElement, type Status, statusTones, type, u } from '../base.ts';
import { Glide } from '../glide.ts';
import { arc, polar } from '../flight/geometry.ts';
import { fixed } from '../flight/format.ts';

/** Every gauge starts at the lower left, in degrees clockwise from twelve o'clock. */
const START = -140;
/** Outer radius, the arc's radius and how far the arc goes. Radii are px on a 1920 px display. */
const DIAL = { ring: [98, 93.3, 280], small: [67.5, 63, 280], well: [128, 95.7, 230] } as const;
/** In a well the arc is a broad band inside the track. At zero it is still this much of it, in degrees either side. */
const BAND = { r: 88.7, wide: 18.6, least: 1.6 } as const;

/**
 * A number on an arc that starts at the lower left and ends in a needle. Give it limits and it colors itself: blue
 * inside them, yellow at a caution, red at a warning. Each limit is a tick on the way round, so you see how far off it is.
 *
 * @element spx-gauge
 */
export class SpxGauge extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    statusTones,
    css`
      :host {
        --fill: var(--tone-line);
        position: relative;
        display: inline-grid;
        place-items: center;
        flex: none;
        width: ${u(2 * DIAL.ring[0])};
        aspect-ratio: 1;
        font-variant-numeric: lining-nums tabular-nums;
      }
      :host([look='small']) {
        width: ${u(2 * DIAL.small[0])};
      }
      :host([look='well']) {
        width: ${u(2 * DIAL.well[0])};
      }
      :host([status='rate']) {
        --fill: ${c('fill')};
      }
      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      path {
        fill: none;
      }
      .disc {
        fill: ${c('well')};
        stroke: color-mix(in srgb, ${c('line')} 62%, ${c('field')});
        stroke-width: 2;
      }
      .track {
        stroke: color-mix(in srgb, ${c('line-soft')} 55%, transparent);
        stroke-width: 2;
      }
      .end {
        stroke: ${c('line-soft')};
        stroke-width: 2.5;
      }
      .limit {
        stroke: var(--fill);
        stroke-width: 2.5;
      }
      .value-arc {
        stroke: var(--fill);
        stroke-width: 9;
      }
      .needle {
        stroke: var(--fill);
        stroke-width: 2.5;
      }
      :host([look='well']) .track {
        stroke: color-mix(in srgb, ${c('line')} 60%, ${c('well')});
      }
      :host([look='well']) .end {
        stroke: ${c('text')};
        stroke-width: 4;
      }
      :host([look='well']) .value-arc {
        stroke-width: ${BAND.wide};
      }
      /* Once the arc has passed the mark, a dark edge keeps the two apart. */
      .aim {
        fill: ${c('nominal')};
        stroke: ${c('well')};
        stroke-width: 2;
        paint-order: stroke;
      }
      .target {
        position: absolute;
        /* From the middle of the dial to the first line of the two. */
        top: calc(50% + ${u(49)});
        display: grid;
        justify-items: center;
        gap: ${u(6)};
        color: ${c('text')};
      }
      .target > :first-child {
        ${type('fine', 'regular', 1.2)}
        ${caps}
        color: ${c('text-soft')};
      }
      .target > :last-child {
        ${type('label', 'bold', 1.2)}
        max-width: ${u(124)};
        ${clamp(1)}
      }
      .text {
        position: relative;
        display: grid;
        justify-items: center;
        text-align: center;
        translate: 0 ${u(-2.5)};
      }
      .label {
        ${type('label')}
        ${caps}
        color: ${c('text-soft')};
        /* A long name wraps upwards, so it stays inside the arc and the numbers of a row of gauges stay on one line. */
        display: flex;
        align-items: end;
        height: 1lh;
        max-width: ${u(140)};
        text-wrap: balance;
        line-height: 1.1;
      }
      .label span {
        ${clamp(2)}
      }
      .number {
        ${type('readout', 'regular', 1)}
        margin-block: ${u(7.6)} ${u(13.8)};
        color: ${c('text')};
      }
      .unit {
        ${type('heading', 'bold', 1.1)}
        color: ${c('text')};
      }
      :host([look='small']) .label {
        max-width: ${u(95)};
      }
      :host([look='small']) .number {
        ${type('heading', 'bold', 1)}
        margin-block: ${u(10.4)} ${u(9.4)};
      }
      :host([look='small']) .unit {
        ${type('body', 'bold', 1.1)}
      }
      :host([look='well']) .text {
        translate: none;
      }
      :host([look='well']) .label {
        max-width: ${u(170)};
        margin-block-end: ${u(7)};
      }
      :host([look='well']) .number {
        margin: 0;
      }
      :host([look='well']) .unit {
        font-size: ${u(28)};
        font-weight: 400;
      }
    `,
  ];

  /** Names the number. */
  @property() label = '';

  /** The number now. */
  @property({ type: Number }) value = 0;

  /** The value at the start of the arc. */
  @property({ type: Number }) min = 0;

  /** The value at the end of the arc. */
  @property({ type: Number }) max = 100;

  /** The unit. It sits under the number, or right against it in a well. */
  @property() unit = '';

  /** Decimals to show. Keep the count fixed so the number doesn't jump about. */
  @property({ type: Number }) digits = 2;

  /** `ring` floats on the screen. `small` is the same for a second row. `well` is the filled dial over the Forward View. */
  @property({ reflect: true }) look: 'ring' | 'small' | 'well' = 'ring';

  /** Only the needle, without the arc behind it. For a value that should stay where it is, such as the pressure of a cooling loop. */
  @property({ type: Boolean, reflect: true }) bare = false;

  /** At or below this the gauge turns yellow. */
  @property({ type: Number, attribute: 'caution-low' }) cautionLow?: number;

  /** At or above this the gauge turns yellow. */
  @property({ type: Number, attribute: 'caution-high' }) cautionHigh?: number;

  /** At or below this the gauge turns red. */
  @property({ type: Number, attribute: 'warning-low' }) warningLow?: number;

  /** At or above this the gauge turns red. */
  @property({ type: Number, attribute: 'warning-high' }) warningHigh?: number;

  /** Where the value is going. A green mark points at it from inside the arc. */
  @property({ type: Number }) target?: number;

  /** What the target is, such as "Stage 1 Peak". A well has room to show it. */
  @property({ attribute: 'target-name', useDefault: true }) targetName = '';

  /** Set from the limits. Read it, don't write it. */
  @property({ reflect: true }) status: Status = 'rate';

  private readonly glide = new Glide(this, { share: 0 });

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const { value: v } = this;
    const low = (limit?: number) => limit !== undefined && v <= limit;
    const high = (limit?: number) => limit !== undefined && v >= limit;
    this.status = low(this.warningLow) || high(this.warningHigh) ? 'warning' : low(this.cautionLow) || high(this.cautionHigh) ? 'caution' : 'rate';
  }

  protected override render() {
    const well = this.look === 'well';
    const [size, r, sweep] = DIAL[this.look] ?? DIAL.ring;
    const shareOf = (value: number) => Math.min(1, Math.max(0, (value - this.min) / (this.max - this.min || 1)));
    const at = (value: number) => START + sweep * shareOf(value);
    const spoke = (from: number, to: number, a: number) => `M${polar(0, 0, from, a).join(' ')}L${polar(0, 0, to, a).join(' ')}`;
    // Only the arc and the needle take their time. The number and the color are the value's own, from the first frame.
    const now = START + sweep * this.glide.to({ share: shareOf(this.value) }).share;
    const stop = START + sweep;
    const limits = [this.warningLow, this.cautionLow, this.cautionHigh, this.warningHigh].filter((limit) => limit !== undefined).map(at);
    // A limit the arc has already passed is a cut in it. One still ahead is a tick.
    const cuts = [START, ...limits.filter((a) => a < now).sort((a, b) => a - b), now];
    const gap = 60 / r;
    const pieces = cuts.slice(1).map((to, i) => [cuts[i]! + (i ? gap : 0), to - (i < cuts.length - 2 ? gap : 0)] as const);
    const [tip, half, tall] = well ? [BAND.r - 3, 8, 9.5] : [r - 5, 6, 7];
    const aim = this.target === undefined ? nothing : svg`<path class="aim" transform="rotate(${at(this.target).toFixed(1)})" d="M0 ${-tip}L${half} ${tall - tip}H${-half}Z"/>`;
    const words = this.status === 'warning' ? ', warning' : this.status === 'caution' ? ', caution' : '';
    const number = fixed(this.value, this.digits);
    const goal = this.target === undefined ? '' : `, target ${[this.targetName, fixed(this.target, this.digits), this.unit].filter(Boolean).join(' ')}`;
    // Seven characters fill the dial. A longer number is set smaller, on the same line.
    const digits = number.length > 7 ? html`<span style="font-size:${(7 / number.length).toFixed(2)}em">${number}</span>` : number;
    return html`<svg viewBox="${-size} ${-size} ${2 * size} ${2 * size}" aria-hidden="true">
        ${well ? svg`<circle class="disc" r=${size - 2}/>` : nothing}
        ${this.bare ? nothing : svg`<path class="track" d=${arc(0, 0, r, START, stop)}/><path class="end" d=${well ? spoke(r - 7.6, r + 1, stop) : spoke(r - 4.5, r + 4.5, stop)}/>`}
        ${well && !this.bare
          ? svg`<path class="value-arc" d=${arc(0, 0, BAND.r, START - BAND.least, now + BAND.least)}/>`
          : [
              ...limits.filter((a) => a > now).map((a) => svg`<path class="limit" d=${spoke(r - 4.5, r + 4.5, a)}/>`),
              ...(this.bare ? [] : pieces).filter(([from, to]) => to > from).map(([from, to]) => svg`<path class="value-arc" d=${arc(0, 0, r, from, to)}/>`),
              svg`<path class="needle" d=${spoke(r * 0.85, r + 4.5, now)}/>`,
            ]}
        ${aim}
      </svg>
      <div class="text" role="meter" aria-label=${this.label} aria-valuenow=${this.value} aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuetext="${number} ${this.unit}${words}${goal}">
        <span class="label" title=${this.label}><span>${this.label}</span></span>
        <span class="number">${digits}${well && this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}</span>
        ${!well && this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}
      </div>
      ${well && this.target !== undefined && this.targetName ? html`<div class="target" aria-hidden="true"><span>Target</span><span title=${this.targetName}>${this.targetName}</span></div>` : nothing}`;
  }
}

define('spx-gauge', SpxGauge);

declare global {
  interface HTMLElementTagNameMap {
    'spx-gauge': SpxGauge;
  }
}
