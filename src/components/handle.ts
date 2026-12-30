import { css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { c, define, grippable, m, SpxElement, u, wrapsControl } from '../base.ts';

const PULL = 56;
const TWIST = 90;

/**
 * The last resort: a handle that is pulled, then twisted. Two different movements in a row, so neither a knock nor a
 * reflex can set it off.
 *
 * @element spx-handle
 * @fires {CustomEvent<null>} pull - Emitted when the handle is all the way out.
 * @fires {CustomEvent<null>} release - Emitted when it has been pulled and then twisted a quarter turn. This is the one that counts.
 */
export class SpxHandle extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-block;
        width: ${u(740)};
        max-width: 100%;
        ${grippable}
      }
      .recess {
        position: relative;
        display: grid;
        place-items: center;
        height: ${u(296)};
        border: ${u(3)} solid ${c('guard')};
        border-radius: ${u(10)};
        background: radial-gradient(60% 70% at 50% 50%, #050506, #0f1013);
        box-shadow: inset 0 ${u(6)} ${u(22)} rgb(0 0 0 / 0.9);
        overflow: hidden;
      }
      .word {
        position: absolute;
        font-family: var(--spx-font-legend, 'Barlow', 'DIN Alternate', 'Bahnschrift', sans-serif);
        font-weight: 600;
        font-size: max(${u(24)}, var(--spx-type-floor, 11px));
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: ${c('legend')};
      }
      .word.top {
        top: ${u(20)};
      }
      .word.bottom {
        bottom: ${u(20)};
      }
      .grip {
        position: relative;
        width: ${u(420)};
        height: ${u(78)};
        border-radius: ${u(26)};
        background: linear-gradient(#3b3e45, #17181b 46%, #0b0c0e);
        box-shadow:
          inset 0 ${u(2)} 0 rgb(255 255 255 / 0.2),
          0 calc(${u(6)} + var(--out) * ${u(34)}) calc(${u(12)} + var(--out) * ${u(30)}) rgb(0 0 0 / 0.75);
        transform: scale(calc(1 + var(--out) * 0.13)) rotate(calc(var(--turned) * 1deg));
        cursor: grab;
        touch-action: none;
      }
      .grip.resting {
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
        top: ${u(17)};
        width: ${u(26)};
        height: ${u(44)};
        border-radius: ${u(5)};
        background: ${c('guard')};
      }
      .grip::before {
        left: ${u(-14)};
      }
      .grip::after {
        right: ${u(-14)};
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
    return html`<div class="recess">
      <span class="word top" aria-hidden="true">${this.label}</span>
      <div
        class="grip ${this.held ? '' : 'resting'}"
        style="--out:${this.out};--turned:${this.turned}"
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
      <span class="word bottom" aria-hidden="true">${this.label}</span>
    </div>`;
  }
}

define('spx-handle', SpxHandle);

declare global {
  interface HTMLElementTagNameMap {
    'spx-handle': SpxHandle;
  }
}
