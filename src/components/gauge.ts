import { css, html, nothing, type PropertyValues, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, clamp, define, m, QdElement, type Status, statusTones, type, u } from '../base.ts';
import { arc } from '../flight/geometry.ts';
import { fixed } from '../flight/format.ts';

const START = -135;
const SWEEP = 270;

/**
 * A number on an arc that starts at the lower left. Give it limits and it colors itself: blue inside them, yellow at a
 * caution, red at a warning.
 *
 * @element qd-gauge
 */
export class QdGauge extends QdElement {
  static override styles = [
    ...QdElement.styles,
    statusTones,
    css`
      :host {
        position: relative;
        display: inline-grid;
        place-items: center;
        flex: none;
        width: ${u(168)};
        aspect-ratio: 1;
        font-variant-numeric: lining-nums tabular-nums;
      }
      :host([look='well']) {
        width: ${u(236)};
      }
      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .disc {
        fill: none;
      }
      :host([look='well']) .disc {
        fill: ${c('well')};
        stroke: ${c('line-soft')};
        stroke-width: 1;
      }
      .track {
        fill: none;
        stroke: ${c('line-soft')};
        stroke-width: 1.4;
      }
      .value-arc {
        fill: none;
        stroke: var(--tone-line);
        stroke-width: 4;
        transition: stroke ${m('change')} linear;
      }
      :host([look='well']) .value-arc {
        stroke-width: 2.4;
      }
      .text {
        position: relative;
        display: grid;
        justify-items: center;
        gap: ${u(2)};
        text-align: center;
      }
      .label {
        ${type('label')}
        ${caps}
        color: ${c('text-soft')};
        /* A long name wraps upwards, so it stays inside the arc and the numbers of a row of gauges stay on one line. */
        display: flex;
        align-items: end;
        height: 1lh;
        max-width: ${u(116)};
        text-wrap: balance;
        line-height: 1.1;
      }
      .label span {
        ${clamp(2)}
      }
      :host([look='well']) .label {
        max-width: ${u(170)};
      }
      .number {
        ${type('heading', 'regular', 1.1)}
        font-size: ${u(30)};
        color: ${c('text')};
      }
      .unit {
        ${type('label', 'regular', 1.1)}
        color: ${c('text-soft')};
      }
      :host([look='well']) .number {
        ${type('readout', 'regular', 1)}
      }
      :host([look='well']) .unit {
        font-size: ${u(28)};
        color: inherit;
      }
      :host([status='caution']) .number,
      :host([status='warning']) .number {
        color: var(--tone);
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

  /** `ring` floats on the screen. `well` is the filled dial over the Forward View. */
  @property({ reflect: true }) look: 'ring' | 'well' = 'ring';

  /** At or below this the gauge turns yellow. */
  @property({ type: Number, attribute: 'caution-low' }) cautionLow?: number;

  /** At or above this the gauge turns yellow. */
  @property({ type: Number, attribute: 'caution-high' }) cautionHigh?: number;

  /** At or below this the gauge turns red. */
  @property({ type: Number, attribute: 'warning-low' }) warningLow?: number;

  /** At or above this the gauge turns red. */
  @property({ type: Number, attribute: 'warning-high' }) warningHigh?: number;

  /** Set from the limits. Read it, don't write it. */
  @property({ reflect: true }) status: Status = 'rate';

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const { value: v } = this;
    const low = (limit?: number) => limit !== undefined && v <= limit;
    const high = (limit?: number) => limit !== undefined && v >= limit;
    this.status = low(this.warningLow) || high(this.warningHigh) ? 'warning' : low(this.cautionLow) || high(this.cautionHigh) ? 'caution' : 'rate';
  }

  protected override render() {
    const share = Math.min(1, Math.max(0, (this.value - this.min) / (this.max - this.min || 1)));
    // An empty arc still shows a tick, so zero reads as a value and not as a gauge that is broken.
    const end = START + Math.max(5, share * SWEEP);
    const well = this.look === 'well';
    const r = well ? 38 : 46;
    const words = this.status === 'warning' ? ', warning' : this.status === 'caution' ? ', caution' : '';
    const number = fixed(this.value, this.digits);
    return html`<svg viewBox="0 0 100 100" aria-hidden="true">
        ${svg`<circle class="disc" cx="50" cy="50" r="49.4"/>
        <path class="track" d=${arc(50, 50, r, START, START + SWEEP)}/>
        <path class="value-arc" d=${arc(50, 50, r, START, end)}/>`}
      </svg>
      <div class="text" role="meter" aria-label=${this.label} aria-valuenow=${this.value} aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuetext="${number} ${this.unit}${words}">
        <span class="label" title=${this.label}><span>${this.label}</span></span>
        <span class="number">${number}${well && this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}</span>
        ${!well && this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}
      </div>`;
  }
}

define('qd-gauge', QdGauge);

declare global {
  interface HTMLElementTagNameMap {
    'qd-gauge': QdGauge;
  }
}
