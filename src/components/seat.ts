import { css, html, nothing, type PropertyValues, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, clamp, define, m, SpxElement, SpxPicker, tellSet, type, u, wrapsControl } from '../base.ts';

/** A crew seat standing on its foot plate, in display px. We drew it ourselves, from proportions read off the photographs. */
const SEAT = svg`
  <path class="cavity" d="M54.8 177.2V145.5C55.4 130.4 59.8 117.7 65.5 102.6 77.5 73.6 92.6 49.4 109 24.7 116.6 14.4 122.9 12 132.1 12H176.2C185.7 12 191.1 15 197.4 24.1 212.5 46.4 230.8 73.6 242.8 100.8 248.8 115.3 250.4 127.4 250.4 142.5V177.2Z"/>
  <path class="dim" d="M89.5 82.1 92.6 106.2 89.5 145.5 85.7 178.7H80.7L82.5 153H69L72.1 130.4 87.9 115.3ZM203.7 79 215.7 97.2 235.2 124.9V140L213.1 134.9 204.6 124.3Z"/>
  <path class="band" d="M92.6 121.3C92.6 70 96.4 49.4 124.2 47.6H187.3C200.5 48.8 204.9 57.9 204.9 70V82.1H200.5C199.3 71.8 194.2 68.2 184.1 68.2H124.8C108.4 70 102.7 76.6 102.1 89.6V134.9H95.2Z"/>
  <path class="cushion" d="M103.4 79C108.4 71.8 117.9 70 124.8 70H184.1C193.6 70 198 73.6 199.9 82.1L204.6 148.5 203.1 248.2H94.2L92.6 148.5 102.1 133.4Z"/>
  <path class="shade" d="M103.4 79C108.4 71.8 117.9 70 124.8 70H184.1C193.6 70 198 73.6 199.9 82.1L201.5 106.2H102.1Z"/>
  <path class="lit" d="M98.9 214.9Q111.6 210.4 122.6 216.4V248.2H98.9ZM169.9 227 203.1 218V242.1L174.7 244.5ZM182.5 138.8 191.1 140 199.9 208.9 184.1 218 174.7 178.7Z"/>
  <path class="lap" d="M94.2 269.3 130.5 263.9 174.7 266.3 203.7 260.2 194.2 324.3 152.6 327.3 102.7 330.3Z"/>
  <path class="belt" d="M187.3 88.1H203.1L199.9 121.3 174.7 148.5 136.8 208.9V234.6H124.2V208.9L114.7 160.6 121.7 152.1 136.8 187.8 162 136.4ZM206.8 106.2 216.3 136.4 210 208.9 216.3 266.3 208.7 314.6H195.2L203.1 263.3 199.9 208.9Z"/>
  <path class="belt" d="M92.6 246.7 130.5 251.2 136.8 259 155.7 266.3 174.7 257.2 208.7 245.1V257.8L174.7 268.7H159.5V318.2H152.6L121 264.8 92.6 257.8Z"/>
  <path class="well" d="M100.8 333.3 152.6 329.7 208.7 325.5V406.7H106.8Z"/>
  <path class="plate" d="M109 407H199.9Q206.2 407 206.2 414.3L204.3 433.9H106.8Z"/>
  <path class="rail" d="M218.8 159.1 220.7 202.9M235.2 266.3 235.9 329.7 215 433.9"/>
  <path class="inner" d="M92.6 343.3 103.4 433.9M215.7 353.9 208.7 420.3"/>
  <path class="frame" d="M88.9 191.4C76.9 208.9 68 227 65.5 254.2L69.3 296.5 73.7 350.8 98.3 436.9H215.7"/>
  <path class="arm" d="M218.8 208.9Q232.1 227 234 257.2L229.9 311.6H216.9L218.8 266.3Z"/>
  <path class="shell" d="M54.8 177.2V145.5C55.4 130.4 59.8 117.7 65.5 102.6 77.5 73.6 92.6 49.4 109 24.7 116.6 14.4 122.9 12 132.1 12H176.2C185.7 12 191.1 15 197.4 24.1 212.5 46.4 230.8 73.6 242.8 100.8 248.8 115.3 250.4 127.4 250.4 142.5V177.2"/>
  <path class="glint" d="M119.1 102.6H173.4"/>
  <path class="knob" d="M67.4 287.4 83.8 284.4M76.9 304 87 303.1M146.3 325.2 160.8 324.3M235.2 257.2V267.8M102.1 436.9 113.5 434.8M115.4 141.3 117.2 143.7"/>
  <path class="grip" d="M222.6 318.2 220.7 343.3"/>
  <path class="buckle" d="M133.6 242.1 141.5 230.6 154.2 228.5 166.8 234.6 174 243.6 165.2 254.2 152.6 259.6 140 254.2Z"/>
  <path class="hole" d="M124.9 411.8a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M133.1 417.3a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M141.3 411.8a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M162.8 411.8a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M171 417.3a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M179.2 411.8a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M123 429.4a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M143.9 429.4a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M159.6 429.4a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M181.7 429.4a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0"/>`;

/** The two loudspeakers in the ceiling. */
const SPEAKERS = [204.5, 296].map(
  (y) => svg`<circle class="rim" cx="151" cy=${y} r="38"/><circle class="gap" cx="151" cy=${y + 1} r="29.5"/><circle class="cone" cx="150" cy=${y - 1.5} r="24"/>
    <path class="mouth" d="M134 ${y - 6}q16 6 34 1q0 7-9 10t-13 11q-3-6-4-12t-8-10Z"/><circle class="mouth" cx="153" cy=${y - 19} r="3"/>`,
);

/** A gray of the drawing: how much light there is on that part, over whatever is behind it. */
const tint = (light: number) => css`color-mix(in srgb, ${c('sky')} ${light}%, transparent)`;

/** The ring on the floor: wide in front, narrow behind. */
const FLOOR = svg`<path class="floor" fill-rule="evenodd" d="M5.5 464a145.5 30 0 1 0 291 0a145.5 30 0 1 0-291 0ZM23 461.5a128 22.5 0 1 1 256 0a128 22.5 0 1 1-256 0Z"/>`;

/**
 * One place in the cabin that sound goes to: a crew seat, or the loudspeakers. A ring on the floor marks the one the
 * controls below are about.
 *
 * @element spx-seat
 */
export class SpxSeat extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: block;
        width: ${u(302)};
      }
      button {
        display: grid;
        justify-items: center;
        align-content: start;
        width: 100%;
        padding: ${u(13.5)} 0 0;
        border-radius: ${u(4)};
        background: linear-gradient(color-mix(in srgb, ${c('field')} var(--lit, 0%), transparent), transparent ${u(400)});
      }
      :host([selected]) button {
        --lit: 58%;
      }
      @media (hover: hover) {
        :host(:not([selected])) button:hover {
          --lit: 26%;
        }
      }
      .name {
        ${type('heading', 'bold', 1.1)}
        ${clamp(2)}
        text-align: center;
      }
      .role {
        ${type('label', 'regular', 1.1)}
        ${caps}
        margin-block: ${u(1.2)} ${u(1.3)};
        min-height: 1.1em;
        color: ${c('text-faint')};
      }
      svg {
        width: 100%;
        overflow: visible;
      }
      .cavity {
        fill: ${tint(20)};
      }
      .dim {
        fill: ${tint(54)};
      }
      .plate {
        fill: ${tint(44)};
      }
      .band {
        fill: ${tint(58)};
      }
      .cushion {
        fill: ${tint(30)};
      }
      .shade {
        fill: ${tint(12)};
      }
      .lit {
        fill: ${tint(24)};
      }
      .lap {
        fill: ${tint(62)};
      }
      .belt,
      .arm {
        fill: ${c('bar')};
      }
      .well {
        fill: color-mix(in srgb, ${c('bar')} 60%, transparent);
      }
      .shell,
      .frame,
      .rail,
      .inner,
      .glint,
      .knob,
      .grip {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .shell {
        stroke-width: 6.5;
        stroke-linecap: butt;
      }
      .frame {
        stroke: ${c('sky')};
        stroke-width: 6;
      }
      .rail {
        stroke-width: 4.5;
      }
      .inner {
        stroke: ${tint(76)};
        stroke-width: 5;
      }
      .glint {
        stroke-width: 4;
      }
      .knob {
        stroke-width: 7;
      }
      .grip {
        stroke-width: 13;
      }
      .buckle {
        fill: color-mix(in srgb, ${c('line-strong')} 70%, ${c('sky')});
      }
      .hole {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: 1.4;
      }
      .rim {
        fill: ${tint(56)};
      }
      .cone {
        fill: ${tint(66)};
        stroke: ${c('line-strong')};
        stroke-width: 5;
      }
      .gap,
      .mouth {
        fill: ${c('field')};
      }
      .mouth {
        opacity: 0.8;
      }
      .floor {
        fill: ${c('text')};
        opacity: 0;
        transform: scale(0.9);
        transform-origin: 151px 464px;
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
    if (changed.has('value')) tellSet(this, 'spx-seats');
  }

  protected override render() {
    return html`<button aria-pressed=${this.selected}>
      <span class="name">${this.label}</span><span class="role">${this.occupant || nothing}</span>
      <svg viewBox="-2 -5 302 500" aria-hidden="true">${FLOOR}${this.kind === 'seat' ? SEAT : SPEAKERS}</svg>
    </button>`;
  }
}

define('spx-seat', SpxSeat);

/**
 * The places in the cabin side by side, in the order they stand in the craft. One is picked, and the controls under it
 * are about that one.
 *
 * @element spx-seats
 * @slot - `spx-seat` elements, five at most.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another place. Cancel it to keep the current one.
 */
export class SpxSeats extends SpxPicker {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: block;
      }
      div {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: ${u(30)};
      }
    `,
  ];

  protected readonly item = 'spx-seat';

  /** Names the set for a screen reader. */
  @property() label = 'Places';

  protected override render() {
    return html`<div role="group" aria-label=${this.label}><slot @slotchange=${this.sync}></slot></div>`;
  }
}

define('spx-seats', SpxSeats);

declare global {
  interface HTMLElementTagNameMap {
    'spx-seat': SpxSeat;
    'spx-seats': SpxSeats;
  }
}
