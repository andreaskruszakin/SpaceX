import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, clamp, control, define, SpxElement, type, u, wrapsControl } from '../base.ts';
import { fixed, signed } from '../flight/format.ts';
import './icon.ts';

const HOLD = 400;
const REPEAT = 90;

/**
 * A level with a minus and a plus under it. Two big targets beat a slider in a glove: the number moves one step per press,
 * and keeps moving while the finger stays down.
 *
 * @element spx-stepper
 * @fires {CustomEvent<{ value: number }>} update - Emitted for every step. Cancel it to keep the current value.
 * @fires {CustomEvent<{ on: boolean }>} transmit - Emitted when the transmit button is pressed. Cancel it to keep the current state.
 */
export class SpxStepper extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        grid-template-columns: minmax(0, 1fr);
        justify-items: center;
        width: ${u(258)};
        box-sizing: border-box;
      }
      .label {
        ${type('label')}
        ${caps}
        color: ${c('text-soft')};
        /* A long name wraps upwards, so the numbers of a row of levels stay on one line. */
        display: flex;
        align-items: end;
        height: 1lh;
        text-align: center;
      }
      .label span {
        ${clamp(2)}
      }
      .value {
        ${type('display', 'light', 1)}
        min-width: ${u(180)};
        margin-block-start: ${u(3.2)};
        text-align: center;
        white-space: nowrap;
        border-radius: ${u(4)};
      }
      .value:focus-visible {
        outline: ${u(3)} solid ${c('rate')};
        outline-offset: ${u(3)};
      }
      .unit {
        font-size: 0.77em;
        font-weight: 400;
      }
      .keys {
        display: flex;
        gap: ${u(9.6)};
        margin-block-start: ${u(22.3)};
      }
      button {
        ${control}
        display: grid;
        place-items: center;
        width: ${u(71)};
        height: ${u(71)};
        border-radius: ${u(8)};
        --spx-icon-size: ${u(30)};
      }
      .transmit {
        --spx-icon-size: ${u(42)};
      }
      .ghost {
        visibility: hidden;
      }
      @media (hover: hover) {
        button:hover:not(:disabled) {
          background: ${c('field')};
        }
      }
      button:active:not(:disabled) {
        background: ${c('raised')};
        transform: scale(0.97);
      }
      button[aria-pressed='true'] {
        border-color: ${c('text')};
        background: ${c('text')};
        color: ${c('text-invert')};
      }
      button:disabled {
        border-color: ${c('line-soft')};
        color: ${c('text-faint')};
      }
    `,
  ];

  /** Names the level. */
  @property() label = '';

  /** The level now. */
  @property({ type: Number }) value = 0;

  /** The lowest value. Minus switches off there. */
  @property({ type: Number }) min = 0;

  /** The highest value. Plus switches off there. */
  @property({ type: Number }) max = 100;

  /** How far one press goes. */
  @property({ type: Number }) step = 1;

  /** Set right against the number. */
  @property() unit = '';

  /** Shows a plus sign above zero. For a trim around a middle, such as +12dB. */
  @property({ type: Boolean }) signed = false;

  /** Adds a transmit button in front, for a level that belongs to a radio. */
  @property({ type: Boolean, attribute: 'can-transmit' }) canTransmit = false;

  /** The microphone is open on this radio. */
  @property({ type: Boolean, reflect: true }) transmitting = false;

  /** Shows the level without the buttons. */
  @property({ type: Boolean, reflect: true }) readonly = false;

  private timer?: ReturnType<typeof setTimeout>;
  private finger?: number;

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stop();
  }

  private set(next: number) {
    const value = Math.min(this.max, Math.max(this.min, Number(next.toFixed(6))));
    if (value !== this.value && this.emit('update', { value }, true)) this.value = value;
  }

  private start(event: PointerEvent, direction: 1 | -1) {
    if (event.button !== 0) return;
    this.stop();
    this.finger = event.pointerId;
    let asked = Number.NaN;
    const go = () => {
      const { value } = this;
      if (this.readonly || (direction < 0 ? value <= this.min : value >= this.max)) return;
      // An app that keeps the value itself may need a moment, or say no. The next step waits until the last one shows.
      if (value !== asked) this.set(value + direction * this.step);
      this.timer = setTimeout(go, Number.isNaN(asked) ? HOLD : REPEAT);
      asked = value;
    };
    go();
    // A finger can lift anywhere, and a button that has just been switched off hears nothing.
    addEventListener('pointerup', this.lift, true);
    addEventListener('pointercancel', this.lift, true);
  }

  /** Another finger may be on another stepper. */
  private lift = (event: PointerEvent) => {
    if (event.pointerId === this.finger) this.stop();
  };

  private stop = () => {
    clearTimeout(this.timer);
    this.timer = undefined;
    removeEventListener('pointerup', this.lift, true);
    removeEventListener('pointercancel', this.lift, true);
  };

  /** Enter and Space arrive as a click with no pointer behind it. A finger has already been counted on the way down. */
  private press(event: MouseEvent, direction: 1 | -1) {
    if (event.detail === 0) this.set(this.value + direction * this.step);
  }

  private key(event: KeyboardEvent) {
    const next = {
      ArrowUp: this.value + this.step,
      ArrowRight: this.value + this.step,
      ArrowDown: this.value - this.step,
      ArrowLeft: this.value - this.step,
      PageUp: this.value + this.step * 10,
      PageDown: this.value - this.step * 10,
      Home: this.min,
      End: this.max,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.set(next);
  }

  private transmit() {
    const on = !this.transmitting;
    if (this.emit('transmit', { on }, true)) this.transmitting = on;
  }

  private button(name: 'minus' | 'plus', direction: 1 | -1) {
    const end = direction < 0 ? this.value <= this.min : this.value >= this.max;
    return html`<button
      tabindex="-1"
      aria-label="${direction < 0 ? 'Lower' : 'Raise'} ${this.label}"
      ?disabled=${end}
      @pointerdown=${(event: PointerEvent) => this.start(event, direction)}
      @pointerleave=${this.lift}
      @contextmenu=${(event: Event) => event.preventDefault()}
      @click=${(event: MouseEvent) => this.press(event, direction)}
    >
      <spx-icon name=${name}></spx-icon>
    </button>`;
  }

  protected override render() {
    const digits = String(this.step).split('.')[1]?.length ?? 0;
    const text = this.signed ? signed(this.value, digits) : fixed(this.value, digits);
    // The sign keeps its place at zero, so the digits don't step sideways as the level passes through it.
    const ghost = this.signed && this.value === 0 ? html`<span class="ghost" aria-hidden="true">+</span>` : nothing;
    return html`<span class="label" aria-hidden="true"><span>${this.label}</span></span>
      <span
        class="value"
        role=${this.readonly ? 'img' : 'spinbutton'}
        tabindex=${this.readonly ? nothing : 0}
        aria-label=${this.readonly ? `${this.label} ${text} ${this.unit}` : this.label}
        aria-valuenow=${this.readonly ? nothing : this.value}
        aria-valuemin=${this.readonly ? nothing : this.min}
        aria-valuemax=${this.readonly ? nothing : this.max}
        aria-valuetext=${this.readonly ? nothing : `${text} ${this.unit}`.trim()}
        @keydown=${this.readonly ? nothing : this.key}
        >${ghost}${text}${this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}</span
      >
      ${this.readonly
        ? nothing
        : html`<div class="keys">
            ${this.canTransmit
              ? html`<button class="transmit" aria-label="Transmit on ${this.label}" aria-pressed=${this.transmitting} @click=${this.transmit}><spx-icon name="transmit"></spx-icon></button>`
              : nothing}
            ${this.button('minus', -1)}${this.button('plus', 1)}
          </div>`}`;
  }
}

define('spx-stepper', SpxStepper);

declare global {
  interface HTMLElementTagNameMap {
    'spx-stepper': SpxStepper;
  }
}
