import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, SpxPicker, type, u } from '../base.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * The bar along the bottom of a screen: where you can go, what the craft is doing, what it will do next, and who can hear you.
 * It sits at the bottom because a crew member lifts an arm to reach the screen, and the bottom is the shortest lift.
 *
 * @element spx-bar
 * @slot - `spx-tab` elements, five at most.
 * @slot state - What the craft is doing now: a `spx-readout` with `size="fine"` and `align="end"`.
 * @slot mode - How it is pointing: a `spx-readout` with `size="fine"`.
 * @slot links - `spx-signal` elements.
 * @slot clock - Zulu time. A second element in this slot stands under it, for the time since liftoff.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another tab. Cancel it to keep the current one.
 */
export class SpxBar extends SpxPicker {
  static override styles = [
    ...SpxPicker.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: ${u(839)} ${u(243)} minmax(max-content, 1fr) auto;
        align-items: center;
        height: ${u(shape.bar)};
        background: ${c('bar')};
        color: ${c('text')};
      }
      nav {
        display: flex;
        height: 100%;
        padding-inline-start: ${u(19)};
        background: linear-gradient(${c('line-soft')} 0 0) no-repeat right / ${u(line.control)} ${u(44)};
      }
      /* Between two places, and before each link, the line is only just there. */
      ::slotted(spx-tab:not(:first-child)),
      ::slotted(spx-signal) {
        background: linear-gradient(color-mix(in srgb, ${c('line-soft')} 40%, transparent) 0 0) no-repeat left / ${u(line.control)} ${u(38)};
      }
      .now {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        height: 100%;
      }
      .state,
      .mode {
        display: grid;
        padding-block-end: ${u(2.8)};
      }
      .state {
        justify-self: end;
        padding-inline-end: ${u(19)};
      }
      .next {
        display: grid;
        place-items: center;
        box-sizing: border-box;
        height: ${u(48)};
        padding: 0 ${u(18.5)};
        border-inline: ${u(line.control)} solid ${c('line-soft')};
      }
      .next span {
        display: grid;
        place-items: center;
        width: 100%;
        height: ${u(54)};
        padding: 0 ${u(10)};
        ${type('label', 'bold', 1.2)}
        font-size: max(${u(14)}, var(--spx-type-floor, 11px));
        text-align: center;
        text-wrap: balance;
        background: ${c('well')};
      }
      .next [data-on] {
        background: ${c('raised')};
        box-shadow: 0 0 ${u(18)} ${c('raised')};
      }
      .mode {
        padding-inline: ${u(20)} ${u(32)};
      }
      .end {
        display: flex;
        align-items: center;
        gap: ${u(26)};
        height: 100%;
        padding-inline-end: ${u(21.3)};
      }
      .links {
        display: flex;
        gap: ${u(25)};
      }
      ::slotted(spx-signal) {
        padding-inline-start: ${u(17)};
      }
      .clock {
        display: grid;
        align-content: center;
        row-gap: ${u(4)};
        text-align: end;
        height: ${u(48)};
        padding: ${u(3)} 0 0 ${u(14)};
        border-inline-start: ${u(line.control)} solid ${c('line-soft')};
        ${type('label')}
        color: ${c('text-soft')};
        white-space: nowrap;
      }
    `,
  ];

  protected readonly item = 'spx-tab';

  /** The state the craft will enter by itself. It lights up the middle of the bar, so nobody is surprised. */
  @property() next = '';

  /** Names the tabs for a screen reader. */
  @property() label = 'Screens';

  protected override render() {
    return html`<div class="now">
        <nav aria-label=${this.label}><slot @slotchange=${this.sync}></slot></nav>
        <div class="state"><slot name="state"></slot></div>
      </div>
      <div class="next" role="status"><span ?data-on=${this.next !== ''}>${this.next}</span></div>
      <div class="mode"><slot name="mode"></slot></div>
      <div class="end">
        <div class="links"><slot name="links"></slot></div>
        <div class="clock"><slot name="clock"></slot></div>
      </div>`;
  }
}

define('spx-bar', SpxBar);

declare global {
  interface HTMLElementTagNameMap {
    'spx-bar': SpxBar;
  }
}
