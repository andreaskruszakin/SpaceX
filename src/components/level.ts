import { css, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, QdElement, type Status, statusTones, type, u } from '../base.ts';

/**
 * How full something is, as a bar with its value at the end. For charge, propellant and other stores.
 *
 * @element qd-level
 */
export class QdLevel extends QdElement {
  static override styles = [
    ...QdElement.styles,
    statusTones,
    css`
      :host {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: ${u(6)} ${u(16)};
        align-items: end;
        font-variant-numeric: lining-nums tabular-nums;
      }
      .label {
        ${type('label')}
        color: ${c('text-soft')};
      }
      .value {
        ${type('body', 'bold')}
        color: ${c('text')};
      }
      :host([status='caution']) .value,
      :host([status='warning']) .value {
        color: var(--tone);
      }
      .track {
        grid-column: 1 / -1;
        height: ${u(10)};
        border-radius: ${u(5)};
        background: ${c('line-soft')};
        overflow: hidden;
      }
      .fill {
        height: 100%;
        border-radius: inherit;
        background: var(--tone-line);
        transform-origin: 0 50%;
        transition: transform ${m('change')} ${m('ease')};
      }
    `,
  ];

  /** Names the store, for example "Battery 1 charge". */
  @property() label = '';

  /** 0 to 100. */
  @property({ type: Number }) value = 0;

  /** At or below this it turns yellow. */
  @property({ type: Number, attribute: 'caution-low' }) cautionLow = 30;

  /** At or below this it turns red. */
  @property({ type: Number, attribute: 'warning-low' }) warningLow = 15;

  /** Set from the limits. Read it, don't write it. */
  @property({ reflect: true }) status: Status = 'rate';

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.status = this.value <= this.warningLow ? 'warning' : this.value <= this.cautionLow ? 'caution' : 'rate';
  }

  protected override render() {
    const value = Math.min(100, Math.max(0, this.value));
    return html`<span class="label" id="label">${this.label}</span><span class="value">${value.toFixed(0)}%</span>
      <div class="track" role="meter" aria-labelledby="label" aria-valuenow=${value} aria-valuemin="0" aria-valuemax="100" aria-valuetext="${value.toFixed(0)}%${this.status === 'rate' ? '' : `, ${this.status}`}">
        <div class="fill" style="transform:translateX(${value - 100}%)"></div>
      </div>`;
  }
}

define('qd-level', QdLevel);

declare global {
  interface HTMLElementTagNameMap {
    'qd-level': QdLevel;
  }
}
