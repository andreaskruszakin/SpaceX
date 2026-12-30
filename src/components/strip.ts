import { css, html } from 'lit';
import { c, define, SpxElement, u } from '../base.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * The telemetry strip across the top of a screen: where the flight is on the left, the numbers on the right.
 *
 * @element spx-strip
 * @slot - The left side: a menu button, the phase, a clock.
 * @slot readouts - The right side: `spx-readout` elements, spread evenly.
 */
export class SpxStrip extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: flex;
        align-items: start;
        gap: ${u(20)};
        height: ${u(shape.top)};
        padding: ${u(15)} 0 0 ${u(15)};
        border-bottom: ${u(line.control)} solid ${c('line-soft')};
        --spx-label-gap: ${u(6)};
      }
      ::slotted(spx-button) {
        --spx-button-size: ${u(72)};
        --spx-icon-size: ${u(52)};
      }
      ::slotted(:not(spx-button)) {
        padding-block-start: ${u(2)};
      }
      /* A label over a smaller value sits lower, so the pair stays centered on the menu button. */
      ::slotted([size='heading']) {
        padding-block-start: ${u(6)};
      }
      .readouts {
        display: flex;
        margin-inline-start: auto;
      }
      ::slotted([slot='readouts']) {
        box-sizing: border-box;
        min-width: ${u(204.8)};
      }
      ::slotted([slot='readouts']:last-child) {
        min-width: ${u(194)};
      }
    `,
  ];

  protected override render() {
    return html`<slot></slot><div class="readouts"><slot name="readouts"></slot></div>`;
  }
}

define('spx-strip', SpxStrip);

declare global {
  interface HTMLElementTagNameMap {
    'spx-strip': SpxStrip;
  }
}
