import { css, html, nothing, type PropertyValues, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { c, caps, clamp, define, m, SpxElement, SpxPicker, tellSet, type, u, wrapsControl } from '../base.ts';

/** A shade of the drawing, from the lit shell (100) down to the dark of the straps (0). The two ends are set in the styles below. */
const tone = (light: number) => `color-mix(in srgb,var(--lit-end) ${light}%,var(--dark-end))`;
const fade = (id: string, way: string, stops: [at: number, light: number, opacity?: number][]) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${way}>${stops.map(([at, light, opacity = 1]) => `<stop offset="${at}" stop-color="${tone(light)}" stop-opacity="${opacity}"/>`).join('')}</linearGradient>`;
/** One half drawn, the other half its mirror image. */
const both = (half: string) => `<g>${half}</g><g transform="matrix(-1 0 0 1 302 0)">${half}</g>`;
const RIM = 'M55 172.5V135C55 121 59 108.5 66 94.5 78.5 70 93 47 109 26.5 115 18.5 121.5 14.5 131 14.5H151.5';
const SIDE = 'M92 181C80.5 196 70.5 214 67.5 236 66 251 67 266 69.5 283L77 346C80 368 88 404 97.5 434.5';

/**
 * A crew seat standing on its foot plate, in display px. We drew it ourselves, from proportions read off the photographs:
 * the hood with its padding, the back with the belts over it, the two thigh pads, the frame, and the plate the feet go on.
 */
const SEAT = `<defs>
  ${fade('hood', 'x2="0" y1="18" y2="146"', [[0, 9], [0.22, 20], [0.4, 40], [0.62, 26], [1, 12]])}
  ${fade('wing', 'x1="72" x2="98" y1="138" y2="96"', [[0, 74], [0.6, 56], [1, 34]])}
  ${fade('band', 'x2="0" y1="60" y2="130"', [[0, 72], [0.2, 58], [1, 46]])}
  ${fade('head', 'x2="0" y1="69" y2="116"', [[0, 50], [0.45, 38], [1, 19]])}
  ${fade('back', 'x2="0" y1="106" y2="262"', [[0, 13], [0.3, 22], [0.62, 33], [0.84, 50], [1, 36]])}
  ${fade('round', 'x1="96" x2="151"', [[0, 0, 0.62], [0.3, 0, 0.12], [0.62, 100, 0.07], [1, 0, 0.06]])}
  ${fade('thigh', 'x2="0" y1="252" y2="320"', [[0, 34], [0.35, 57], [0.86, 72], [1, 52]])}
  ${fade('beam', 'x1="70" x2="106" y1="330" y2="322"', [[0, 82], [0.3, 60], [0.72, 36], [1, 20]])}
  ${fade('tube', 'x2="0" y1="180" y2="436"', [[0, 100], [0.26, 98], [0.4, 74], [0.7, 82], [1, 96]])}
  ${fade('well', 'x2="0" y1="322" y2="404"', [[0, 0, 0.95], [1, 0, 0.55]])}
  ${fade('plate', 'x2="0" y1="403" y2="434"', [[0, 22], [1, 46]])}
  ${fade('lip', 'x2="0" y1="431" y2="442"', [[0, 100], [0.5, 88], [1, 52]])}
</defs>
${both(`<path fill="url(#hood)" d="M151.5 16H131C122 16 116 20 110.5 27.5 94.5 48 80 71 67.5 95.5 62 106 59 115 58 125L79 148H98L103 128H151.5Z"/>
  <path fill="url(#wing)" d="M90.5 87 97 104V146.5H79.5Q73.5 146.5 74.5 140L76.5 128Z"/>
  <path fill="none" stroke="${tone(84)}" stroke-width="1.2" stroke-linejoin="round" d="M90.5 88 76.5 128 74.5 140Q73.5 146 79.5 146H96"/>
  <path fill="url(#beam)" d="M72 268 94 262 96 326 111 408 107 436H98C90 408 82 374 78.5 346Z"/>
  <path fill="none" stroke="${tone(20)}" stroke-width="2" d="M95 262 97 327 111 407"/>
  <path fill="${tone(16)}" d="M86 188 97 178V262L74 270C70 244 74 210 86 188Z"/>
  <path fill="url(#back)" d="M151.5 104H103V128L96 146V262H151.5Z"/><path fill="url(#round)" d="M151.5 104H103V128L96 146V262H151.5Z"/>
  <path fill="${tone(62)}" opacity=".5" d="M106 206Q117 201 130 207L133 236H106Z"/>
  <path fill="none" stroke="${tone(8)}" stroke-width="1.4" opacity=".7" d="M106 200Q118 195 134 202M151.5 176H141"/>
  <path fill="${tone(10)}" d="M151.5 244H94V326H151.5Z"/><path fill="url(#thigh)" d="M100 256Q124 250 147 260V319Q122 326 99 321 94 290 100 256Z"/><path fill="none" stroke="${tone(92)}" stroke-width="1.3" stroke-linecap="round" d="M101 320.5Q122 325 145.5 319"/>
  <path fill="${tone(0)}" d="M96.5 130 105.5 124V246L97 252Z"/><path fill="none" stroke="${tone(34)}" stroke-width=".9" d="M105.5 126V244"/>`)}
<path fill="url(#band)" d="M96.5 128V84Q96.5 60 121 60H181Q205.5 60 205.5 84V128H196V86Q196 70 180 70H122Q106 70 106 86V128Z"/>
<path fill="none" stroke="${tone(92)}" stroke-width="1.2" d="M97.2 100V84Q97.2 60.7 121 60.7H181Q204.8 60.7 204.8 84V100"/>
<path fill="url(#head)" d="M106 116V86Q106 70 122 70H180Q196 70 196 86V116Q151 124 106 116Z"/><path fill="none" stroke="${tone(8)}" stroke-width="1.6" d="M106 116Q151 124 196 116"/>
<path fill="${tone(4)}" d="M119 97.5H183V108H119Z" opacity=".6"/><path fill="none" stroke="${tone(100)}" stroke-width="5.4" stroke-linecap="round" d="M123 101H179"/><path fill="none" stroke="${tone(58)}" stroke-width="1.2" stroke-linecap="round" d="M124 103.2H178"/>
${both(`<path fill="${tone(0)}" d="M111 114 124.5 116 150 200V230H141.5L139 206Z"/><path fill="none" stroke="${tone(38)}" stroke-width=".9" d="M124.5 117 149.5 199M112 116 139.5 206"/>
  <path fill="${tone(82)}" d="M117.5 141 126.5 138.5 129.5 147.5 120.5 150Z"/><path fill="${tone(20)}" d="M121 143.5 125.5 142.2 126.7 145.7 122.2 147Z"/>
  <path fill="${tone(0)}" d="M95 238 138 236 141 248 95 251Z"/><path fill="none" stroke="${tone(38)}" stroke-width=".9" d="M95 238.5 138 236.5"/>
  <path fill="${tone(0)}" d="M118 249 131 248.5 147.5 300V318Z"/><path fill="none" stroke="${tone(34)}" stroke-width=".8" d="M131 249 147.5 300"/>`)}
<path fill="${tone(0)}" d="M145 248H157V320H145Z"/><path fill="none" stroke="${tone(34)}" stroke-width=".8" d="M145.5 252V318M156.5 252V318"/>
<g fill="${tone(82)}">${[-58, 58, -115, 115, 180].map((turn) => `<path transform="rotate(${turn} 151 240)" d="M145.5 222.5Q151 220 156.5 222.5L155 240H147Z"/>`).join('')}</g>
<circle cx="151" cy="240" r="13" fill="${tone(26)}"/><circle cx="151" cy="239.2" r="12" fill="${tone(94)}"/><circle cx="151" cy="239.2" r="8.2" fill="none" stroke="${tone(48)}" stroke-width="1.1"/><path fill="none" stroke="${tone(40)}" stroke-width="2.4" stroke-linecap="round" d="M146.5 239.2H155.5M151 234.7V243.7"/>
<path fill="url(#well)" d="M99 323H203L192 404H110Z"/><path fill="none" stroke="${tone(30)}" stroke-width="1.2" d="M99.5 325Q151 331 202.5 325"/>
<rect x="140" y="314.5" width="22" height="10.5" rx="3.2" fill="${tone(96)}"/><path fill="${tone(44)}" d="M144 318.5H158V320.3H144Z"/>
<path fill="url(#plate)" d="M112 403H190Q194 403 194.5 407L197 434H105L107.5 407Q108 403 112 403Z"/><path fill="none" stroke="${tone(66)}" stroke-width="1" d="M112 403.5H190"/>
<g fill="${tone(4)}" stroke="${tone(88)}" stroke-width="1.3">${[-30.5, -13, 13, 30.5].map((x) => `<circle cx="${151 + x}" cy="409.5" r="2.3"/>`).join('')}${[-21.7, 21.7].map((x) => `<circle cx="${151 + x}" cy="417" r="2.3"/>`).join('')}${[-32, -11, 11, 32].map((x) => `<circle cx="${151 + x}" cy="426" r="2.3"/>`).join('')}</g>
${both(`<path fill="none" stroke="${tone(30)}" stroke-width="8.6" d="${SIDE}"/><path fill="none" stroke="url(#tube)" stroke-width="6.4" d="${SIDE}"/>
  <path fill="none" stroke="${tone(36)}" stroke-width="9.4" d="${RIM}"/><path fill="none" stroke="${tone(92)}" stroke-width="7.4" d="${RIM}"/><path fill="none" stroke="${tone(100)}" stroke-width="2.6" d="${RIM}" transform="translate(-.8 -.6)"/>
  <path fill="${tone(58)}" d="M50.8 169H59.2V173.5Q55 175.5 50.8 173.5Z"/>`)}
<rect x="93" y="431" width="116" height="10.5" rx="5" fill="url(#lip)"/>
<g stroke="${tone(34)}" stroke-width=".9"><rect x="65" y="269" width="23" height="8.5" rx="4" fill="${tone(98)}"/><rect x="69.5" y="284.5" width="20" height="10" rx="4.5" fill="${tone(98)}"/><rect x="92" y="327" width="9.5" height="15" rx="4" fill="${tone(86)}"/>
  <rect x="210" y="306" width="20" height="38" rx="7.5" fill="${tone(98)}" transform="rotate(4 220 325)"/><rect x="230.5" y="262" width="8.5" height="17" rx="4" fill="${tone(96)}"/></g>
<path fill="${tone(60)}" d="M214 318.5H227.5V320.3H214ZM213.7 325H227.2V326.8H213.7ZM213.3 331.5H226.8V333.3H213.3Z"/>`;

/** The two loudspeakers in the ceiling: a ring in the panel, a bright dish in it, and the dark in the middle the sound comes from. */
const SPEAKERS = `<defs>${fade('bezel', 'x2="0" y1="-38" y2="38"', [[0, 30], [0.5, 50], [1, 74]])}${fade('dish', 'x2="0" y1="-27" y2="27"', [[0, 78], [0.45, 96], [1, 100]])}
  <radialGradient id="cone" cy=".56"><stop stop-color="${tone(4)}"/><stop offset=".3" stop-color="${tone(26)}"/><stop offset=".72" stop-color="${tone(62)}"/><stop offset="1" stop-color="${tone(90)}"/></radialGradient></defs>
  ${[204.5, 296].map((y) => `<g transform="translate(151 ${y})"><circle r="38" fill="url(#bezel)"/><circle r="37.3" fill="none" stroke="${tone(84)}" stroke-width="1.2" opacity=".6"/><circle cy="1.4" r="29" fill="${tone(14)}"/><circle r="26.4" fill="url(#dish)"/><circle r="19" fill="url(#cone)"/><circle r="19" fill="none" stroke="${tone(56)}" stroke-width=".9"/><path d="M-6-14.5Q0-17.5 6-14.5 5.5-10.5 0-10.5T-6-14.5Z" fill="${tone(30)}"/></g>`).join('')}`;

/** What it casts on the floor, and the ring there: wide in front, narrow behind. */
const FLOOR = svg`<radialGradient id="cast"><stop stop-color="var(--cast)" stop-opacity=".85"/><stop offset=".55" stop-color="var(--cast)" stop-opacity=".5"/><stop offset="1" stop-color="var(--cast)" stop-opacity="0"/></radialGradient>
  <ellipse class="cast" cx="151" cy="456" rx="118" ry="21" fill="url(#cast)"/>
  <path class="floor" fill-rule="evenodd" d="M5.5 464a145.5 30 0 1 0 291 0a145.5 30 0 1 0-291 0ZM23 461.5a128 22.5 0 1 1 256 0a128 22.5 0 1 1-256 0Z"/>`;

/**
 * One place in the cabin that sound goes to: a crew seat, or the loudspeakers. A ring on the floor marks the one the
 * controls below are about.
 *
 * It is a drawing. On a page that has loaded `spacex-unofficial-design-system/models` the seat stands there in three
 * dimensions instead, and the picked one turns a little toward you.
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
      .stand {
        position: relative;
        width: 100%;
      }
      /* The model's box has the seat in its middle, and the drawing in it stands where it always stood. */
      spx-model {
        position: absolute;
        inset: 0;
        translate: ${u(2)} ${u(-17)};
      }
      /* The drawing is one ramp between these two, so a seat stays a lit thing with dark belts on a white ground too. */
      svg {
        --lit-end: color-mix(in srgb, ${c('text')} 45%, ${c('line-strong')});
        --dark-end: ${c('bar')};
        --cast: ${c('void')};
        display: block;
        width: 100%;
        overflow: visible;
      }
      @supports (color: light-dark(red, red)) {
        svg {
          color-scheme: var(--spx-scheme);
          --lit-end: light-dark(${c('canvas')}, color-mix(in srgb, ${c('text')} 45%, ${c('line-strong')}));
          --dark-end: light-dark(${c('text-soft')}, ${c('bar')});
          --cast: light-dark(${c('sky')}, ${c('void')});
        }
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
      <span class="stand" aria-hidden="true"
        ><svg viewBox="-2 -5 302 500">${FLOOR}${this.kind === 'seat' ? nothing : unsafeSVG(SPEAKERS)}</svg>${this.kind === 'seat'
          ? html`<spx-model name="seat" afloat yaw=${this.selected ? -13 : 0} pitch=${this.selected ? 4 : 0} scale="1.5528"><svg viewBox="0 -22 302 500">${unsafeSVG(SEAT)}</svg></spx-model>`
          : nothing}</span
      >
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
