import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, QdPicker, type, u } from '../base.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * The bar along the bottom of a screen: where you can go, what the craft is doing, what it will do next, and who can hear you.
 * It sits at the bottom because a crew member lifts an arm to reach the screen, and the bottom is the shortest lift.
 *
 * @element qd-bar
 * @slot - `qd-tab` elements, five at most.
 * @slot state - What the craft is doing now: a `qd-readout` with `size="fine"` and `align="end"`.
 * @slot mode - How it is pointing: a `qd-readout` with `size="fine"`.
 * @slot links - `qd-signal` elements.
 * @slot clock - Zulu time.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another tab. Cancel it to keep the current one.
 */
export class QdBar extends QdPicker {
  static override styles = [
    ...QdPicker.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: ${u(828)} ${u(252)} minmax(max-content, 1fr) auto;
        align-items: center;
        height: ${u(shape.bar)};
        background: ${c('bar')};
        color: ${c('text')};
      }
      nav {
        display: flex;
        height: 100%;
        padding-inline-start: ${u(23)};
      }
      .now {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        height: 100%;
      }
      .state {
        justify-self: end;
        padding-inline-end: ${u(13)};
      }
      .next {
        display: grid;
        place-items: center;
        box-sizing: border-box;
        height: ${u(48)};
        padding: 0 ${u(24)};
        border-inline: ${u(line.hair)} solid ${c('line-soft')};
      }
      .next span {
        display: grid;
        place-items: center;
        width: 100%;
        height: ${u(54)};
        padding: 0 ${u(10)};
        ${type('label', 'bold', 1.2)}
        font-size: max(${u(14)}, var(--qd-type-floor, 11px));
        text-align: center;
        text-wrap: balance;
        background: ${c('raised')};
        box-shadow: 0 0 ${u(18)} ${c('raised')};
      }
      .mode {
        padding-inline: ${u(20)} ${u(32)};
      }
      .end {
        display: flex;
        align-items: center;
        gap: ${u(38)};
        padding-inline-end: ${u(27)};
      }
      .links {
        display: flex;
        gap: ${u(22)};
      }
      .clock {
        ${type('label')}
        color: ${c('text-soft')};
        white-space: nowrap;
      }
    `,
  ];

  protected readonly item = 'qd-tab';

  /** The state the craft will enter by itself. It lights up the middle of the bar, so nobody is surprised. */
  @property() next = '';

  /** Names the tabs for a screen reader. */
  @property() label = 'Screens';

  protected override render() {
    return html`<div class="now">
        <nav aria-label=${this.label}><slot @slotchange=${this.sync}></slot></nav>
        <div class="state"><slot name="state"></slot></div>
      </div>
      <div class="next" role="status">${this.next ? html`<span>${this.next}</span>` : nothing}</div>
      <div class="mode"><slot name="mode"></slot></div>
      <div class="end">
        <div class="links"><slot name="links"></slot></div>
        <div class="clock"><slot name="clock"></slot></div>
      </div>`;
  }
}

define('qd-bar', QdBar);

declare global {
  interface HTMLElementTagNameMap {
    'qd-bar': QdBar;
  }
}
