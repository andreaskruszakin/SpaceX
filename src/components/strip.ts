import { css, html } from 'lit';
import { c, define, QdElement, u } from '../base.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * The telemetry strip across the top of a screen: where the flight is on the left, the numbers on the right.
 *
 * @element qd-strip
 * @slot - The left side: a menu button, the phase, a clock.
 * @slot readouts - The right side: `qd-readout` elements, spread evenly.
 */
export class QdStrip extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: flex;
        align-items: start;
        gap: ${u(16)};
        height: ${u(shape.top)};
        padding: ${u(9)} ${u(10)} 0;
        border-bottom: ${u(line.control)} solid ${c('line')};
        --qd-label-gap: ${u(4)};
      }
      ::slotted(:not(qd-button)) {
        padding-block-start: ${u(5)};
      }
      .readouts {
        display: flex;
        margin-inline-start: auto;
      }
      ::slotted([slot='readouts']) {
        box-sizing: border-box;
        min-width: ${u(209)};
      }
      ::slotted([slot='readouts']:last-child) {
        min-width: ${u(176)};
      }
    `,
  ];

  protected override render() {
    return html`<slot></slot><div class="readouts"><slot name="readouts"></slot></div>`;
  }
}

define('qd-strip', QdStrip);

declare global {
  interface HTMLElementTagNameMap {
    'qd-strip': QdStrip;
  }
}
