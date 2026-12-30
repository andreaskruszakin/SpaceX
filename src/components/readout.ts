import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, SpxElement, type Status, statusTones, type, u } from '../base.ts';

/**
 * A label over a value. The value can be a number with its unit or a few words.
 *
 * @element spx-readout
 * @slot - Replaces `value`, for markup such as a clock.
 */
export class SpxReadout extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    statusTones,
    css`
      :host {
        display: inline-grid;
        gap: var(--spx-label-gap, ${u(4)});
        justify-items: start;
        white-space: nowrap;
        font-variant-numeric: lining-nums tabular-nums;
      }
      :host([align='end']) {
        justify-items: end;
      }
      :host([align='center']) {
        justify-items: center;
      }
      .label {
        ${type('label')}
        ${caps}
        color: ${c('text-soft')};
      }
      .value {
        ${type('readout', 'regular', 1)}
        color: var(--tone);
      }
      .unit {
        margin-inline-start: 0.04em;
        font-size: 0.78em;
      }
      /* The first digit has room of its own on its left, so the label starts where the digit's stem does. */
      :host([size='readout'][align='start']) .label {
        padding-inline-start: ${u(2.6)};
      }
      :host([size='fine']) {
        gap: ${u(3)};
      }
      :host([size='fine']) .label {
        ${type('fine')}
      }
      :host([size='fine']) .value {
        ${type('label', 'bold', 1.2)}
      }
      :host([size='label']) .value {
        ${type('label', 'bold', 1.2)}
      }
      :host([size='body']) .value {
        ${type('body', 'bold', 1.2)}
      }
      :host([size='heading']) {
        gap: ${u(9)};
      }
      :host([size='heading']) .value {
        ${type('heading', 'bold', 1.1)}
      }
      :host([size='display']) .value {
        ${type('display', 'light', 1)}
      }
      :host([size='display']) .unit {
        font-size: 0.72em;
        font-weight: 400;
      }
      :host([stale]) .value {
        color: ${c('text-faint')};
      }
    `,
  ];

  /** Names the value. Set in capitals on screen, read normally by a screen reader. */
  @property() label = '';

  /** The value, already formatted. `spacex-unofficial-design-system/flight` has the formatters. */
  @property() value = '';

  /** The unit, set smaller and right against the number. Every number with a unit shows it. */
  @property() unit = '';

  /** `fine` is for the bar and for chips. `label` is as small as its own label, for a setting over a picture. `body` and `heading` are bold, for words and secondary numbers. `readout` is telemetry. `display` is for the numbers a whole screen is about. */
  @property({ reflect: true }) size: 'fine' | 'label' | 'body' | 'heading' | 'readout' | 'display' = 'readout';

  /** Which edge the label and the value share. */
  @property({ reflect: true }) align: 'start' | 'center' | 'end' = 'start';

  /** Colors the value. Leave it off while the value is fine: a quiet screen is a healthy one. */
  @property({ reflect: true }) status: Status = 'neutral';

  /** The number stopped updating. It dims and says so. */
  @property({ type: Boolean, reflect: true }) stale = false;

  protected override render() {
    return html`${this.label ? html`<span class="label">${this.label}</span>` : nothing}
      <span class="value"
        ><slot>${this.value}</slot>${this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}${['caution', 'degraded', 'warning'].includes(this.status) ? html`<span class="sr">, ${this.status}</span>` : nothing}${this.stale ? html`<span class="sr">, not updating</span>` : nothing}</span
      >`;
  }
}

define('spx-readout', SpxReadout);

declare global {
  interface HTMLElementTagNameMap {
    'spx-readout': SpxReadout;
  }
}
