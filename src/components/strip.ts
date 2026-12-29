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
        gap: ${u(20)};
        height: ${u(shape.top)};
        padding: ${u(15)} 0 0 ${u(15)};
        border-bottom: ${u(line.control)} solid ${c('line-soft')};
        --qd-label-gap: ${u(6)};
      }
      ::slotted(qd-button) {
        --qd-button-size: ${u(72)};
        --qd-icon-size: ${u(52)};
      }
      ::slotted(:not(qd-button)) {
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

define('qd-strip', QdStrip);

declare global {
  interface HTMLElementTagNameMap {
    'qd-strip': QdStrip;
  }
}
