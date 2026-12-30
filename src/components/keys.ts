import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { c, caps, clamp, define, m, SpxElement, u, wrapsControl } from '../base.ts';
import { cancel, execute, isArmed } from '../flight/command.ts';
import type { IconName } from '../icons/icons.ts';
import './icon.ts';
import { shape } from '../tokens/index.ts';

/** Engraved words on hardware are set in a road-sign face and not in Lato: the keys come from a different shop. */
const legend = css`
  font-family: var(--spx-font-legend, 'Barlow', 'DIN Alternate', 'Bahnschrift', sans-serif);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${c('legend')};
`;

/**
 * A physical key: a word that glows, a lamp over it, and travel you can see. It is for the few things that have to work
 * when a screen doesn't.
 *
 * @element spx-key
 * @fires {CustomEvent<null>} press - Emitted when the key goes down, or when it has been held for `hold` milliseconds.
 */
export class SpxKey extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: block;
        width: ${u(136)};
        --spx-icon-size: ${u(36)};
      }
      button {
        position: relative;
        display: grid;
        align-content: center;
        justify-items: center;
        gap: ${u(5)};
        width: 100%;
        height: ${u(124)};
        padding: ${u(26)} ${u(8)} ${u(12)};
        border-radius: ${u(9)};
        background: ${c('key')};
        box-shadow:
          inset 0 ${u(1.5)} 0 rgb(255 255 255 / 0.11),
          inset 0 ${u(-3)} ${u(5)} rgb(0 0 0 / 0.7),
          0 ${u(2)} ${u(3)} rgb(0 0 0 / 0.8);
        transition: transform var(--travel) ${m('ease')};
      }
      button:active,
      .down {
        --travel: ${m('press')};
        transform: translateY(${u(2)}) scale(0.985);
      }
      .words {
        ${legend}
        font-size: max(${u(19)}, var(--spx-type-floor, 10px));
        line-height: 1.12;
        max-width: 100%;
        ${clamp(3)}
        text-align: center;
        text-wrap: balance;
        text-shadow: 0 0 ${u(8)} rgb(233 238 219 / 0.35);
      }
      spx-icon {
        color: ${c('legend')};
      }
      .lamp {
        position: absolute;
        top: ${u(15)};
        left: 50%;
        width: ${u(36)};
        height: ${u(6)};
        margin-inline-start: ${u(-18)};
        border-radius: ${u(1.5)};
        background: rgb(233 238 219 / 0.3);
        overflow: hidden;
        transition:
          background-color ${m('change')} linear,
          box-shadow ${m('change')} linear;
      }
      :host([lamp='on']) .lamp,
      .lamp.ready {
        background: ${c('legend')};
        box-shadow: 0 0 ${u(10)} ${c('legend')};
      }
      :host([lamp='blue']) .lamp {
        background: ${c('rate')};
        box-shadow: 0 0 ${u(12)} ${c('rate')};
      }
      :host([lamp='red']) .lamp {
        background: ${c('warning')};
        box-shadow: 0 0 ${u(12)} ${c('warning')};
      }
      .held {
        display: block;
        height: 100%;
        background: ${c('caution')};
        transform: scaleX(0);
        transform-origin: 0 50%;
        /* Let go too early, it runs back faster than it filled. */
        transition: transform ${m('change')} ${m('ease')};
      }
      .down .held {
        transform: none;
        transition: transform var(--hold) linear;
      }
      button:disabled .words,
      button:disabled spx-icon {
        opacity: 0.35;
      }
    `,
  ];

  /** The words on the key. */
  @property() label = '';

  /** A glyph under the words. */
  @property() icon?: IconName;

  /** The lamp over the words: `off`, `on`, `blue` for a system that is running, `red` for one that needs you. */
  @property({ reflect: true }) lamp: 'off' | 'on' | 'blue' | 'red' = 'off';

  /** `execute` sends the command that is armed on a screen, `cancel` lets it go. Their lamps light while one is waiting. */
  @property({ reflect: true }) action?: 'execute' | 'cancel';

  /** Milliseconds the key has to stay down before it counts. For a key that turns something off. */
  @property({ type: Number }) hold = 0;

  /** Can't be pressed. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private ready = false;
  @state() private down = false;
  private timer?: ReturnType<typeof setTimeout>;

  private hear = () => {
    this.ready = Boolean(this.action) && isArmed();
  };

  override connectedCallback() {
    super.connectedCallback();
    document.addEventListener('spx-armed', this.hear);
    this.hear();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('spx-armed', this.hear);
    this.up();
  }

  private fire() {
    if (this.action === 'execute') execute();
    if (this.action === 'cancel') cancel();
    this.emit('press', null);
  }

  private start = (event: Event) => {
    if (!this.hold || this.down) return;
    // A key that stays down repeats. Without this, holding Space would fire again and again.
    if (event instanceof KeyboardEvent && (event.repeat || (event.key !== ' ' && event.key !== 'Enter'))) return;
    this.down = true;
    this.timer = setTimeout(() => {
      this.up();
      this.fire();
    }, this.hold);
  };

  private up = () => {
    clearTimeout(this.timer);
    this.down = false;
  };

  protected override render() {
    return html`<button
      class=${this.down ? 'down' : ''}
      style="--hold:${this.hold}ms"
      ?disabled=${this.disabled}
      aria-label=${this.hold ? `${this.label}, press and hold` : this.label}
      @click=${() => this.hold || this.fire()}
      @pointerdown=${this.start}
      @pointerup=${this.up}
      @pointerleave=${this.up}
      @pointercancel=${this.up}
      @keydown=${this.start}
      @keyup=${this.up}
      @blur=${this.up}
      @contextmenu=${(event: Event) => event.preventDefault()}
    >
      <span class="lamp ${this.ready ? 'ready' : ''}"><span class="held"></span></span><span class="words">${this.label}</span>${this.icon ? html`<spx-icon name=${this.icon}></spx-icon>` : nothing}
    </button>`;
  }
}

define('spx-key', SpxKey);

/**
 * The tray a set of keys sits in. Its lower lip is red when a key in it can't be taken back.
 *
 * @element spx-keys
 * @slot - `spx-key` and `spx-guard` elements, in rows.
 */
export class SpxKeys extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        --lip: #1a1c20;
        display: inline-block;
      }
      .tray {
        position: relative;
        padding: ${u(16)} ${u(16)} ${u(34)};
        border-radius: ${u(16)} ${u(16)} ${u(40)} ${u(40)} / ${u(16)} ${u(16)} ${u(30)} ${u(30)};
        background: linear-gradient(#17181c, #0b0c0e 80%);
        box-shadow:
          inset 0 ${u(1.5)} 0 rgb(255 255 255 / 0.13),
          0 0 0 ${u(2)} rgb(0 0 0 / 0.55),
          0 ${u(10)} 0 ${u(-1)} #8b9099,
          0 ${u(12)} ${u(18)} rgb(0 0 0 / 0.45);
      }
      .lip {
        position: absolute;
        inset: auto ${u(26)} ${u(9)};
        height: ${u(11)};
        border-radius: ${u(2)} ${u(2)} ${u(8)} ${u(8)};
        background: var(--lip);
      }
      :host([lip='red']) {
        --lip: ${c('guard')};
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--columns), auto);
        gap: ${u(8)};
        align-items: start;
        justify-content: start;
      }
      .note {
        ${legend}
        font-size: max(${u(12)}, var(--spx-type-floor, 9px));
        text-align: center;
        opacity: 0.75;
        margin-block-end: ${u(8)};
      }
    `,
  ];

  /** Names the set for a screen reader. */
  @property() label = '';

  /** Keys in a row. */
  @property({ type: Number }) columns = 5;

  /** `red` when what these keys do can't be undone. */
  @property({ reflect: true }) lip: 'dark' | 'red' = 'dark';

  /** A line engraved over the keys, such as "Press and hold to select string for reset". */
  @property() note = '';

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'group';
  }

  protected override updated() {
    this.nameIt(this.label);
  }

  protected override render() {
    return html`<div class="tray" style="--columns:${this.columns}">
      ${this.note ? html`<div class="note">${this.note}</div>` : nothing}
      <div class="grid"><slot></slot></div>
      <div class="lip"></div>
    </div>`;
  }
}

define('spx-keys', SpxKeys);

/**
 * A clear cover over keys nobody should brush by accident. The keys under it don't answer until it is lifted.
 *
 * @element spx-guard
 * @slot - `spx-key` elements.
 * @fires {CustomEvent<{ open: boolean }>} update - Emitted when the cover is lifted or closed. Cancel it to keep it where it is.
 */
export class SpxGuard extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: grid;
        gap: ${u(5)};
        padding: ${u(7)} ${u(8)} ${u(14)};
        margin: ${u(-7)} 0;
        border: ${u(2)} solid ${c('guard')};
        border-radius: ${u(14)};
        perspective: ${u(1100)};
      }
      .name {
        ${legend}
        font-size: max(${u(12)}, var(--spx-type-floor, 9px));
        line-height: 1.1;
        text-align: center;
        opacity: 0.8;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--columns), auto);
        gap: ${u(8)};
      }
      .cover,
      .lid {
        position: absolute;
        inset: ${u(1)};
        z-index: 1;
      }
      .cover {
        border-radius: ${u(12)};
        background: linear-gradient(168deg, rgb(255 255 255 / 0.17), rgb(255 255 255 / 0.035) 32%, rgb(255 255 255 / 0.02) 62%, rgb(255 255 255 / 0.09));
        box-shadow:
          inset 0 0 0 ${u(1.5)} rgb(255 255 255 / 0.16),
          0 ${u(3)} ${u(8)} rgb(0 0 0 / 0.5);
        transform-origin: 50% 0;
        pointer-events: none;
        transition: transform ${m('enter')} ${m('ease')};
      }
      .cover::after {
        content: '';
        position: absolute;
        inset: auto 50% ${u(3)};
        width: ${u(70)};
        height: ${u(6)};
        margin-inline: ${u(-35)};
        border-radius: ${u(4)};
        background: rgb(255 255 255 / 0.28);
      }
      :host([open]) .cover {
        transform: rotateX(104deg);
      }
      @media (hover: hover) {
        :host(:not([open])) .lid:hover ~ .cover {
          transform: rotateX(7deg);
        }
      }
      .lid {
        border-radius: ${u(12)};
      }
      /* Lifted, it stands over the keys, and that is where a finger reaches for it. */
      :host([open]) .lid {
        inset: ${u(-44)} 50% auto;
        z-index: 2;
        width: ${u(120)};
        height: ${u(shape.target)};
        margin-inline: ${u(-60)};
      }
    `,
  ];

  /** Names the group. It is engraved over the keys. */
  @property() label = '';

  /** A second line under the keys, when the two rows are for two things. */
  @property({ attribute: 'label-below' }) labelBelow = '';

  /** Keys in a row. */
  @property({ type: Number }) columns = 3;

  /** The cover is up and the keys work. */
  @property({ type: Boolean, reflect: true }) open = false;

  private toggle() {
    if (this.emit('update', { open: !this.open }, true)) this.open = !this.open;
  }

  protected override render() {
    // One button lifts the cover and closes it, so focus stays on the cover. A second Enter closes it again and never lands on a key.
    return html`<button class="lid" aria-label="${this.open ? 'Close' : 'Lift'} the cover over ${this.label}" @click=${this.toggle}></button>
      <span class="name">${this.label}</span>
      <div class="grid" style="--columns:${this.columns}" ?inert=${!this.open}><slot></slot></div>
      ${this.labelBelow ? html`<span class="name">${this.labelBelow}</span>` : nothing}
      <div class="cover"></div>`;
  }
}

define('spx-guard', SpxGuard);

declare global {
  interface HTMLElementTagNameMap {
    'spx-key': SpxKey;
    'spx-keys': SpxKeys;
    'spx-guard': SpxGuard;
  }
}
