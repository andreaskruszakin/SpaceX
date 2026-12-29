import { css, html, nothing, type PropertyValues, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { c, clamp, define, m, QdElement, QdPicker, tellSet, type, u, wrapsControl } from '../base.ts';

/** Our own drawing of a reclined crew seat from above. Nothing here was traced. */
const SEAT = svg`
  <path class="shell" d="M52 118C54 66 78 30 110 30S166 66 168 118L158 122C152 90 144 70 134 62H86C76 70 68 90 62 122Z"/>
  <path class="pad" d="M80 78H140L148 128 144 214H76L72 128Z"/>
  <path class="strap" d="M92 80 112 160M128 80 108 160M78 172 106 164M142 172 114 164M110 172V206"/>
  <circle class="buckle" cx="110" cy="164" r="9"/>
  <path class="rail" d="M70 134 62 176 64 226 82 302M150 134 158 176 156 226 138 302"/>
  <path class="pad" d="M74 220H146L142 252H78Z"/>
  <path class="rail" d="M80 302H140M84 292H136"/>
  <path class="grip" d="M156 218V246M64 218V236"/>`;

const SPEAKERS = [132, 194].map(
  (y) => svg`<circle class="cone" cx="110" cy=${y} r="24"/><circle class="cone in" cx="110" cy=${y} r="15"/><circle class="buckle" cx="110" cy=${y} r="7"/>`,
);

/**
 * One place in the cabin that sound goes to: a crew seat, or the loudspeakers. A ring on the floor marks the one the
 * controls below are about.
 *
 * @element qd-seat
 */
export class QdSeat extends QdElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: block;
        width: ${u(300)};
      }
      button {
        display: grid;
        justify-items: center;
        gap: ${u(8)};
        width: 100%;
        padding: ${u(24)} 0 0;
        transition: background-color ${m('change')} linear;
      }
      :host([selected]) button {
        background: linear-gradient(color-mix(in srgb, ${c('raised')} 60%, transparent), transparent 88%);
      }
      @media (hover: hover) {
        :host(:not([selected])) button:hover {
          background: linear-gradient(color-mix(in srgb, ${c('field')} 60%, transparent), transparent 88%);
        }
      }
      .name {
        ${type('heading', 'bold', 1.1)}
        ${clamp(2)}
        text-align: center;
      }
      .role {
        ${type('label', 'regular', 1.1)}
        min-height: 1.1em;
        color: ${c('text-soft')};
      }
      svg {
        width: 100%;
        overflow: visible;
      }
      .shell {
        fill: ${c('line-strong')};
        opacity: 0.85;
      }
      .pad {
        fill: ${c('field')};
        stroke: ${c('line')};
        stroke-width: 1.6;
      }
      .strap {
        fill: none;
        stroke: ${c('line')};
        stroke-width: 7;
      }
      .rail {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: 4;
        stroke-linejoin: round;
        opacity: 0.85;
      }
      .grip {
        stroke: ${c('text')};
        stroke-width: 8;
        stroke-linecap: round;
      }
      .buckle {
        fill: ${c('line-strong')};
      }
      .cone {
        fill: ${c('field')};
        stroke: ${c('line-strong')};
        stroke-width: 3;
      }
      .cone.in {
        stroke-width: 1.6;
      }
      .floor {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 5;
        opacity: 0;
        transform: scale(0.86);
        transform-origin: 110px 318px;
        filter: drop-shadow(0 0 6px ${c('rate')});
        transition:
          opacity ${m('change')} linear,
          transform ${m('change')} ${m('ease')};
      }
      :host([selected]) .floor {
        opacity: 1;
        transform: none;
      }
    `,
  ];

  /** The name of the place, "Seat 2" or "Cabin". */
  @property() label = '';

  /** Who sits there. */
  @property() occupant = '';

  /** What the set's `value` becomes when this one is picked. */
  @property() value = '';

  /** `seat` for a person, `speakers` for the whole cabin. */
  @property({ reflect: true }) kind: 'seat' | 'speakers' = 'seat';

  /** Written by the set. */
  @property({ type: Boolean, reflect: true }) selected = false;

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('value')) tellSet(this, 'qd-seats');
  }

  protected override render() {
    return html`<button aria-pressed=${this.selected}>
      <span class="name">${this.label}</span><span class="role">${this.occupant || nothing}</span>
      <svg viewBox="0 26 220 318" aria-hidden="true">
        ${svg`<ellipse class="floor" cx="110" cy="318" rx="100" ry="20"/>${this.kind === 'seat' ? SEAT : SPEAKERS}`}
      </svg>
    </button>`;
  }
}

define('qd-seat', QdSeat);

/**
 * The places in the cabin side by side, in the order they stand in the craft. One is picked, and the controls under it
 * are about that one.
 *
 * @element qd-seats
 * @slot - `qd-seat` elements, five at most.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another place. Cancel it to keep the current one.
 */
export class QdSeats extends QdPicker {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: block;
      }
      div {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: ${u(64)};
      }
    `,
  ];

  protected readonly item = 'qd-seat';

  /** Names the set for a screen reader. */
  @property() label = 'Places';

  protected override render() {
    return html`<div role="group" aria-label=${this.label}><slot @slotchange=${this.sync}></slot></div>`;
  }
}

define('qd-seats', QdSeats);

declare global {
  interface HTMLElementTagNameMap {
    'qd-seat': QdSeat;
    'qd-seats': QdSeats;
  }
}
