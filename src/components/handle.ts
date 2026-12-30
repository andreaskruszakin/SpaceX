import { css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { c, define, grippable, m, SpxElement, u, wrapsControl } from '../base.ts';

const PULL = 56;
const TWIST = 90;
/** Where the slices of the stem stand, from the panel to the bar. Close enough together that from the side they are one rod. */
const STEM = Array.from({ length: 12 }, (_, i) => (i + 1) / 13);

/**
 * The last resort: a handle that is pulled, then twisted. Two different movements in a row, so neither a knock nor a
 * reflex can set it off.
 *
 * @element spx-handle
 * @cssprop [--spx-handle-reach=0] - How far the bar stands out of the panel, in display px without a unit. It shows where the handle is part of a scene in three dimensions, such as `spx-cockpit`.
 * @fires {CustomEvent<null>} pull - Emitted when the handle is all the way out.
 * @fires {CustomEvent<null>} release - Emitted when it has been pulled and then twisted a quarter turn. This is the one that counts.
 */
export class SpxHandle extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        /* How far the bar stands out of the panel. It only shows where the page puts the handle in three dimensions. */
        --reach: calc(var(--spx-handle-reach, 0) * var(--spx-u));
        display: inline-block;
        width: ${u(740)};
        max-width: 100%;
        transform-style: preserve-3d;
        ${grippable}
      }
      .well {
        position: relative;
        display: grid;
        place-items: center;
        height: ${u(296)};
        transform-style: preserve-3d;
      }
      .well > * {
        grid-area: 1 / 1;
      }
      .panel {
        width: 100%;
        height: 100%;
        border: ${u(3)} solid ${c('guard')};
        border-radius: ${u(16)};
        background: linear-gradient(#111214, #0a0b0c);
      }
      /* The round part turns with the bar, and the word on it says so. */
      .disc {
        position: relative;
        width: ${u(272)};
        height: ${u(272)};
        border-radius: 50%;
        background: linear-gradient(#060607, #0c0d0f 38%, #17181b 72%, #0b0c0d);
        box-shadow:
          0 0 0 ${u(3)} #000,
          0 0 0 ${u(4.5)} rgb(255 255 255 / 0.09),
          inset 0 ${u(10)} ${u(22)} rgb(0 0 0 / 0.8);
        transform: rotate(calc(var(--turned) * 1deg));
      }
      .word {
        position: absolute;
        inset-inline: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: ${u(9)};
        font-family: var(--spx-font-legend, 'Barlow', 'DIN Alternate', 'Bahnschrift', sans-serif);
        font-weight: 600;
        font-size: max(${u(24)}, var(--spx-type-floor, 11px));
        letter-spacing: 0.08em;
        line-height: 1;
        text-transform: uppercase;
        color: ${c('legend')};
        text-shadow: 0 0 ${u(8)} rgb(233 238 219 / 0.35);
      }
      .word.top {
        top: ${u(20)};
      }
      .word.bottom {
        bottom: ${u(20)};
      }
      .word::before,
      .word::after {
        content: '';
        width: ${u(9)};
        height: ${u(11)};
        background: currentcolor;
        clip-path: polygon(100% 0, 100% 100%, 0 50%);
      }
      .word::after {
        transform: scaleX(-1);
      }
      /* Slices of the stem, one behind the other. From the front they are one round end that the bar covers. */
      .stem {
        width: ${u(92)};
        height: ${u(92)};
        border-radius: 50%;
        background: linear-gradient(#3a3c42, #1c1d21 44%, #0b0c0e);
        transform: translateZ(calc(var(--at) * var(--long)));
      }
      .well {
        --long: calc(var(--reach) * (1 + var(--out) * 0.22));
      }
      .grip {
        position: relative;
        width: ${u(596)};
        height: ${u(84)};
        border-radius: ${u(12)};
        background: linear-gradient(#4a4d55, #2c2e33 7%, #1a1b1f 52%, #0c0d0f);
        box-shadow:
          inset 0 0 0 ${u(1.5)} rgb(0 0 0 / 0.5),
          0 calc(${u(6)} + var(--out) * ${u(34)}) calc(${u(12)} + var(--out) * ${u(30)}) rgb(0 0 0 / 0.75);
        transform: translateZ(var(--long)) scale(calc(1 + var(--out) * 0.1)) rotate(calc(var(--turned) * 1deg));
        cursor: grab;
        touch-action: none;
      }
      .resting,
      .resting ~ .stem {
        transition:
          transform ${m('enter')} ${m('ease')},
          box-shadow ${m('enter')} ${m('ease')};
      }
      .grip:active {
        cursor: grabbing;
      }
      .grip::before,
      .grip::after {
        content: '';
        position: absolute;
        inset-block: ${u(9)};
        width: ${u(46)};
        background: linear-gradient(color-mix(in srgb, ${c('guard')}, white 14%), ${c('guard')} 30%, color-mix(in srgb, ${c('guard')}, black 34%));
      }
      .grip::before {
        left: ${u(8)};
        border-radius: ${u(6)} ${u(2)} ${u(2)} ${u(6)};
      }
      .grip::after {
        right: ${u(8)};
        border-radius: ${u(2)} ${u(6)} ${u(6)} ${u(2)};
      }
    `,
  ];

  /** The word engraved over and under the handle. */
  @property() label = 'Eject';

  /** It has been pulled and twisted. Set it to false to put the handle back. */
  @property({ type: Boolean, reflect: true }) released = false;

  @state() private out = 0;
  @state() private turned = 0;
  @state() private held = false;
  private from = { x: 0, y: 0, out: 0, turned: 0 };

  private down(event: PointerEvent) {
    if (event.button !== 0 || this.released) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.held = true;
    this.from = { x: event.clientX, y: event.clientY, out: this.out, turned: this.turned };
  }

  private move(event: PointerEvent) {
    if (!this.held) return;
    const unit = this.offsetWidth / 740;
    // Pulling is towards you, which on a flat screen is down.
    if (this.from.out < 1) this.pullTo(this.from.out + (event.clientY - this.from.y) / (PULL * unit));
    else this.twistTo(this.from.turned + ((event.clientX - this.from.x) / (220 * unit)) * TWIST);
  }

  private up = () => {
    if (!this.held) return;
    this.held = false;
    // Let go half way and it springs back, so a half-done gesture leaves nothing armed.
    if (this.out < 1) this.out = 0;
    else if (!this.released) this.turned = 0;
  };

  private pullTo(value: number) {
    const before = this.out;
    this.out = Math.min(1, Math.max(0, value));
    if (this.out === 1 && before < 1) this.emit('pull', null);
  }

  private twistTo(value: number) {
    this.turned = Math.min(TWIST, Math.max(0, value));
    if (this.turned === TWIST && !this.released) {
      this.released = true;
      this.held = false;
      this.emit('release', null);
    }
  }

  private key(event: KeyboardEvent) {
    if (this.released) return;
    if (event.key === 'ArrowDown') this.pullTo(this.out + 0.25);
    else if (event.key === 'ArrowUp') this.pullTo(this.out - 0.25);
    else if (event.key === 'ArrowRight' && this.out === 1) this.twistTo(this.turned + 15);
    else if (event.key === 'ArrowLeft') this.twistTo(this.turned - 15);
    else if (event.key === 'Escape') this.out = this.turned = 0;
    else return;
    event.preventDefault();
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (this.released) {
      this.out = 1;
      this.turned = TWIST;
    } else if (this.turned === TWIST) this.out = this.turned = 0;
  }

  protected override render() {
    const said = this.released ? 'Released' : this.out < 1 ? `Pulled ${Math.round(this.out * 100)}%` : `Pulled, twisted ${Math.round(this.turned)} of ${TWIST} degrees`;
    const still = this.held ? '' : 'resting';
    return html`<div class="well" style="--out:${this.out};--turned:${this.turned}">
      <div class="panel"></div>
      <div class="disc ${still}" aria-hidden="true"><span class="word top">${this.label}</span><span class="word bottom">${this.label}</span></div>
      ${STEM.map((at) => html`<div class="stem" style="--at:${at}"></div>`)}
      <div
        class="grip ${still}"
        role="slider"
        tabindex="0"
        aria-label="${this.label} handle. Down arrow pulls it, then right arrow twists it."
        aria-valuemin="0"
        aria-valuemax="190"
        aria-valuenow=${Math.round(this.out * 100 + this.turned)}
        aria-valuetext=${said}
        aria-disabled=${this.released || nothing}
        @pointerdown=${this.down}
        @pointermove=${this.move}
        @pointerup=${this.up}
        @pointercancel=${this.up}
        @keydown=${this.key}
      ></div>
    </div>`;
  }
}

define('spx-handle', SpxHandle);

declare global {
  interface HTMLElementTagNameMap {
    'spx-handle': SpxHandle;
  }
}
