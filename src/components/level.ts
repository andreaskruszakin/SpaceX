import { css, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { fixed } from '../flight/format.ts';
import { Glide } from '../glide.ts';
import { c, define, SpxElement, type Status, statusTones, type, u } from '../base.ts';

/**
 * How full something is, as a bar with its value at the end. For charge, propellant and other stores.
 *
 * @element spx-level
 */
export class SpxLevel extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    statusTones,
    css`
      :host {
        --fill: var(--tone-line);
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        column-gap: ${u(6)};
        align-items: end;
        /* In a row it would be no longer than its name. */
        min-width: min(100%, ${u(311)});
        font-variant-numeric: lining-nums tabular-nums;
      }
      :host([status='rate']) {
        --fill: ${c('fill')};
      }
      .label {
        ${type('label', 'regular', 1.2)}
        padding-block-end: ${u(1)};
        color: ${c('text-soft')};
      }
      .value {
        grid-area: 1 / 2 / 3;
        /* Room for the longest number, 100%, so the bars of a stack are all as long as each other. */
        min-width: calc(var(--digits) * 1ch + 0.85em);
        ${type('heading', 'bold', 1)}
        color: ${c('text')};
      }
      :host([status='caution']) .value,
      :host([status='warning']) .value {
        color: var(--tone);
      }
      .track {
        height: ${u(12)};
        border-radius: ${u(6)};
        background: color-mix(in srgb, ${c('line-soft')} 50%, transparent);
        overflow: hidden;
      }
      .fill {
        height: 100%;
        border-radius: inherit;
        background: var(--fill);
      }
    `,
  ];

  /** Names the store, for example "Battery 1 charge". */
  @property() label = '';

  /** 0 to 100. */
  @property({ type: Number }) value = 0;

  /** Decimals to show. */
  @property({ type: Number }) digits = 0;

  /** At or below this it turns yellow. */
  @property({ type: Number, attribute: 'caution-low' }) cautionLow = 30;

  /** At or below this it turns red. */
  @property({ type: Number, attribute: 'warning-low' }) warningLow = 15;

  /** Set from the limits. Read it, don't write it. */
  @property({ reflect: true }) status: Status = 'rate';

  private readonly glide = new Glide(this, { value: 0 });

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.status = this.value <= this.warningLow ? 'warning' : this.value <= this.cautionLow ? 'caution' : 'rate';
  }

  protected override render() {
    const value = Math.min(100, Math.max(0, this.value));
    const number = fixed(value, this.digits);
    return html`<span class="label" id="label">${this.label}</span><span class="value" style="--digits:${this.digits ? this.digits + 3.5 : 3}">${number}%</span>
      <div class="track" role="meter" aria-labelledby="label" aria-valuenow=${value} aria-valuemin="0" aria-valuemax="100" aria-valuetext="${number}%${this.status === 'rate' ? '' : `, ${this.status}`}">
        <div class="fill" style="transform:translateX(${this.glide.to({ value }).value - 100}%)"></div>
      </div>`;
  }
}

define('spx-level', SpxLevel);

declare global {
  interface HTMLElementTagNameMap {
    'spx-level': SpxLevel;
  }
}
