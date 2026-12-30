import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, SpxElement, type, u } from '../base.ts';
import { fixed } from '../flight/format.ts';
import { marks } from '../flight/projection.ts';
import { Glide } from '../glide.ts';

/** One step of the scale, in display px, and how far from the number it is drawn. Both from the photograph. */
const STEP = 60;
const REACH = 114;

/** The decimals a step needs: none for 100, one for 0.5. */
const decimals = (step: number) => (String(step).split('.')[1] ?? '').length;

/**
 * A scale that runs past a number which stands still. For a value that covers a long way in a few minutes, such as speed and
 * altitude during a launch: the number says where you are, and how fast the scale runs says the rest.
 *
 * @element spx-tape
 */
export class SpxTape extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        grid-template-rows: ${u(38)} ${u(2 * REACH)} ${u(38)};
        place-items: center;
        flex: none;
        min-width: ${u(64)};
        white-space: nowrap;
        text-align: center;
        font-variant-numeric: lining-nums tabular-nums;
      }
      .label,
      .unit {
        ${type('fine', 'regular', 1)}
        color: ${c('text-soft')};
      }
      .label {
        ${caps}
      }
      .scale,
      .value {
        grid-area: 2 / 1;
      }
      /* The marks come and go at both ends, and make way for the number in the middle. */
      .scale {
        position: relative;
        place-self: stretch;
        overflow: hidden;
        mask-image: linear-gradient(transparent, #000 ${u(10)}, #000 ${u(REACH - 25)}, transparent ${u(REACH - 15)}, transparent ${u(REACH + 15)}, #000 ${u(REACH + 25)}, #000 calc(100% - ${u(10)}), transparent);
      }
      .scale > * {
        position: absolute;
        inset: 50% 0 auto;
      }
      .scale span {
        ${type('label', 'regular', 1)}
        margin-block-start: -0.5em;
        color: ${c('text-soft')};
      }
      .scale i {
        width: ${u(18)};
        height: ${u(2)};
        margin: ${u(-1)} auto 0;
        background: ${c('line-strong')};
        opacity: 0.8;
      }
      .value {
        ${type('body', 'bold', 1)}
        color: ${c('text')};
      }
    `,
  ];

  /** Names the number. */
  @property() label = '';

  /** The number now. */
  @property({ type: Number }) value = 0;

  /** The unit, at the foot of the scale. */
  @property() unit = '';

  /** How far apart two figures on the scale are, in the value's own unit. A dash stands halfway between them. */
  @property({ type: Number }) step = 100;

  /** Decimals of the number. Without it the number has as many as the scale, which has as many as `step`. */
  @property({ type: Number }) digits?: number;

  /** The scale ends here, for a value that can't be lower. */
  @property({ type: Number }) min?: number;

  /** The scale runs. The number is the value itself from the first frame. */
  private readonly glide = new Glide<'value'>(this, {});

  protected override render() {
    const step = Math.abs(this.step) || 1;
    const { value } = this.glide.to({ value: this.value });
    const place = (mark: number) => `transform:translateY(calc(${(((value - mark) / step) * STEP).toFixed(1)} * var(--spx-u, 1px)))`;
    const on = (from: number) => marks(value, (REACH / STEP) * step, step, from).filter((mark) => this.min === undefined || mark >= this.min);
    return html`<span class="label">${this.label}</span>
      <div class="scale" aria-hidden="true">
        ${on(0).map((mark) => html`<span style=${place(mark)}>${fixed(mark, decimals(step))}</span>`)}${on(step / 2).map((mark) => html`<i style=${place(mark)}></i>`)}
      </div>
      <span class="value">${fixed(this.value, this.digits ?? decimals(step))}</span>
      ${this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}`;
  }
}

define('spx-tape', SpxTape);

declare global {
  interface HTMLElementTagNameMap {
    'spx-tape': SpxTape;
  }
}
