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
        container-type: inline-size;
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
        border-radius: ${u(5)};
        background: linear-gradient(rgb(255 255 255 / 0.022), transparent), ${c('key')};
        /* The keys are one sheet of black with a hairline between them, not caps that stand up. */
        box-shadow:
          inset 0 0 0 ${u(1)} rgb(255 255 255 / 0.035),
          inset 0 ${u(1.5)} ${u(1)} rgb(255 255 255 / 0.03);
        transition: transform var(--travel) ${m('ease')};
      }
      button:active,
      .down {
        --travel: ${m('press')};
        transform: translateY(${u(2)}) scale(0.985);
      }
      .words {
        ${legend}
        /* The emergency keys are narrower than the rest, and so are their letters. */
        font-size: max(min(${u(19)}, 14.2cqw), var(--spx-type-floor, 10px));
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
        width: ${u(34)};
        height: ${u(5)};
        margin-inline-start: ${u(-17)};
        border-radius: ${u(1.5)};
        background: rgb(233 238 219 / 0.17);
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
      /* The light itself is nearly white. Its color is in what it throws round it. */
      :host([lamp='blue']) .lamp {
        background: color-mix(in srgb, ${c('fill')}, white 72%);
        box-shadow:
          0 0 ${u(5)} ${u(1.5)} ${c('fill')},
          0 0 ${u(18)} ${u(2)} color-mix(in srgb, ${c('fill')}, transparent 40%);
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

  /** Shows the glyph alone. The label still names the key. */
  @property({ type: Boolean, reflect: true, attribute: 'glyph-only' }) glyphOnly = false;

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
      <span class="lamp ${this.ready ? 'ready' : ''}"><span class="held"></span></span>${this.glyphOnly && this.icon ? nothing : html`<span class="words">${this.label}</span>`}${this.icon ? html`<spx-icon name=${this.icon}></spx-icon>` : nothing}
    </button>`;
  }
}

define('spx-key', SpxKey);

/**
 * The black plate a set of keys sits in, over the lip that its cover is hinged on. The label on the lip is red when a key in
 * it can't be taken back, and Execute is one of those.
 *
 * @element spx-keys
 * @slot - `spx-key` elements in rows, or one `spx-guard` with the keys in it.
 */
export class SpxKeys extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        --mark: #15161a;
        /* Standing in a cockpit, Chromium gives a press on a cover to the plate behind it. A layer of its own keeps the order. */
        isolation: isolate;
        display: inline-grid;
        grid-template-rows: 1fr auto;
      }
      .plate {
        display: grid;
        grid-template-rows: auto 1fr;
        padding: ${u(14)};
        border-radius: ${u(16)} ${u(16)} 0 0;
        background: linear-gradient(#131417, #08090a 70%);
        box-shadow:
          inset 0 ${u(1.5)} 0 rgb(255 255 255 / 0.1),
          0 0 0 ${u(2)} rgb(0 0 0 / 0.5);
      }
      /* It stands out toward the crew: a flat top that carries the label, and a round edge. */
      .lip {
        position: relative;
        display: grid;
        height: ${u(56)};
        padding: ${u(8)} ${u(22)} ${u(22)};
        border-radius: 0 0 ${u(24)} ${u(24)};
        background: linear-gradient(#24262b, #34373e 58%, #565b64 63%, #2a2c32 69%, #131417 92%, #2b2d33);
        box-shadow:
          0 ${u(2)} 0 rgb(0 0 0 / 0.6),
          0 ${u(10)} ${u(16)} ${u(-4)} rgb(0 0 0 / 0.5);
      }
      :host([lip='red']) {
        --mark: ${c('guard')};
      }
      .mark {
        ${legend}
        display: grid;
        place-content: center;
        min-height: 0;
        background: var(--mark);
        clip-path: polygon(0 62%, 18% 62%, 22% 0, 78% 0, 82% 62%, 100% 62%, 100% 100%, 0 100%);
        font-size: max(${u(13)}, var(--spx-type-floor, 0px));
        line-height: 1;
        white-space: nowrap;
        color: rgb(255 255 255 / 0.62);
      }
      :host([lip='red']) .mark {
        color: rgb(255 255 255 / 0.9);
      }
      .grid {
        grid-row: 2;
        display: grid;
        grid-template-columns: repeat(var(--columns), auto);
        gap: ${u(6)};
        align-items: start;
        justify-content: space-between;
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

  /** `red` on a plate with a key that can't be taken back: an emergency, a pyro, or the Execute that sends a command. */
  @property({ reflect: true }) lip: 'dark' | 'red' = 'dark';

  /** The word on the lip, such as "Emergency". */
  @property() mark = '';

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
    // One guard is as wide as the plate, whatever `columns` says.
    const covered = this.firstElementChild?.localName === 'spx-guard' && this.childElementCount === 1;
    return html`<div class="plate" style="--columns:${covered ? 1 : this.columns}">
        ${this.note ? html`<div class="note">${this.note}</div>` : nothing}
        <div class="grid" style=${covered ? 'justify-content:stretch' : ''}><slot @slotchange=${() => this.requestUpdate()}></slot></div>
      </div>
      <div class="lip"><span class="mark" aria-hidden="true">${this.mark}</span></div>`;
  }
}

define('spx-keys', SpxKeys);

/** How much a key in a corner of a cover takes away from it, in display px. */
const CORNER = { wide: 119, high: 134 };

/**
 * The outline of a cover: a rectangle, or with a key in a top corner a tab that widens under it. Its corners are round,
 * so it is a polygon with a few points on each. `inset` draws it smaller by that much all the way round.
 */
const outline = (start: boolean, end: boolean, inset: number) => {
  const { wide, high } = CORNER;
  type Point = readonly [x: number, y: number];
  type Turn = readonly [share: Point, px: Point, round: number];
  // From the top left the way a clock goes. Each corner: where it is, as a share of the box and display px, and its radius.
  const points: readonly Turn[] = [
    start ? [[0, 0], [wide, 0], 24] : [[0, 0], [0, 0], 14],
    ...(end ? ([[[1, 0], [-wide, 0], 24], [[1, 0], [-wide, high], -20], [[1, 0], [0, high], 24]] as const) : ([[[1, 0], [0, 0], 14]] as const)),
    [[1, 1], [0, 0], 4],
    [[0, 1], [0, 0], 4],
    ...(start ? ([[[0, 0], [0, high], 24], [[0, 0], [wide, high], -20]] as const) : []),
  ];
  const way = (from: number, to: number): Point => {
    const [[a, p], [b, q]] = [points[from]!, points[to]!];
    return [Math.sign((b[0] - a[0]) * 1000 + q[0] - p[0]), Math.sign((b[1] - a[1]) * 1000 + q[1] - p[1])];
  };
  return points.flatMap(([share, px, bent], i) => {
    const [before, after] = [way((i + points.length - 1) % points.length, i), way(i, (i + 1) % points.length)];
    const round = Math.max(0, Math.abs(bent) - Math.sign(bent) * inset);
    return [0, 1, 2, 3, 4].map((step) => {
      const [sin, cos] = [Math.sin((step * Math.PI) / 8), Math.cos((step * Math.PI) / 8)];
      return [0, 1]
        .map((axis) => {
          // Inside is to the right of the way you walk.
          const right = axis ? before[0] + after[0] : -before[1] - after[1];
          const at = px[axis]! + inset * right + round * (after[axis]! * (1 - cos) - before[axis]! * (1 - sin));
          return `calc(${share[axis]! * 100}% + ${at.toFixed(2)} * var(--spx-u))`;
        })
        .join(' ');
    });
  });
};
/** The four outlines there are: without a key in a corner, with one at the start, with one at the end, and with both. */
const shapes = [0, 1, 2, 3].map((corners) => {
  const [outer, inner] = [0, 2].map((inset) => outline(Boolean(corners & 1), corners > 1, inset)) as [string[], string[]];
  // The rim is what lies between the two. They are one line that goes round twice.
  return { whole: `polygon(${outer.join()})`, rim: `polygon(evenodd,${[...outer, outer[0], ...inner, inner[0]].join()})` };
});

/**
 * A clear cover over keys nobody should brush by accident. The keys under it don't answer until it is folded down.
 *
 * @element spx-guard
 * @slot - `spx-key` elements.
 * @slot start - A key at the upper left that the cover leaves free, such as Cancel.
 * @slot end - A key at the upper right that the cover leaves free, such as Execute.
 * @fires {CustomEvent<{ open: boolean }>} update - Emitted when the cover is lifted or closed. Cancel it to keep it where it is.
 */
export class SpxGuard extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: start;
        justify-items: center;
        column-gap: ${u(6)};
        height: 100%;
        box-sizing: border-box;
        perspective: ${u(1500)};
      }
      /* Printed on the panel under the cover. */
      .set {
        grid-column: 2;
        display: grid;
        gap: ${u(5)};
        padding: ${u(6)};
        border: ${u(2)} solid ${c('guard')};
        border-radius: ${u(14)};
      }
      :host([outline='none']) .set {
        align-self: center;
        padding: 0;
        border: 0;
        gap: 0;
      }
      .name {
        ${legend}
        display: grid;
        gap: ${u(3)};
        font-size: max(${u(11.5)}, var(--spx-type-floor, 9px));
        line-height: 1.1;
        text-align: center;
        opacity: 0.62;
      }
      .name::after {
        content: '';
        height: ${u(1.5)};
        background: currentcolor;
        opacity: 0.4;
      }
      .name.below::after {
        order: -1;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--columns), auto);
        gap: ${u(6)};
      }
      /* With a key in each corner there is less room, so all of them are narrower. */
      .corners ::slotted(spx-key),
      ::slotted(spx-key[slot]) {
        width: ${u(108)};
      }
      .cover,
      .lid {
        position: absolute;
        inset: ${u(-6)} ${u(-8)} ${u(-14)};
        z-index: 1;
      }
      .cover {
        transform-origin: 50% 100%;
        pointer-events: none;
        transition: transform ${m('enter')} ${m('ease')};
      }
      .cover i {
        position: absolute;
        inset: 0;
      }
      /* What clear plastic shows: the lamps of the cabin in it, and light along its edge. */
      .cover .glass {
        background: linear-gradient(101deg, rgb(255 250 240 / 0.13), rgb(255 250 240 / 0.1) 22%, rgb(255 250 240 / 0.02) 34%, rgb(255 250 240 / 0.015) 61%, rgb(255 250 240 / 0.07) 74%, rgb(255 250 240 / 0.035));
      }
      .cover .rim {
        background: linear-gradient(rgb(214 220 232 / 0.42), rgb(214 220 232 / 0.2) 60%, rgb(214 220 232 / 0.34));
      }
      :host([open]) .cover {
        transform: rotateX(-107deg);
      }
      @media (hover: hover) {
        :host(:not([open])) .lid:hover ~ .cover {
          transform: rotateX(-7deg);
        }
      }
      .lid {
        clip-path: var(--whole);
      }
      /* Open, it hangs from the lip, and that is where a finger reaches for it. */
      :host([open]) .lid {
        inset: calc(100% + ${u(14)}) 50% auto;
        z-index: 2;
        width: ${u(240)};
        height: ${u(shape.target)};
        margin-inline: ${u(-120)};
        border-radius: ${u(12)};
        clip-path: none;
      }
    `,
  ];

  /** Names the group. It is engraved over the keys. */
  @property() label = '';

  /** A second line under the keys, when the two rows are for two things. */
  @property({ attribute: 'label-below' }) labelBelow = '';

  /** Keys in a row. */
  @property({ type: Number }) columns = 3;

  /** What is printed round the keys: a `red` line with the words in it, or `none` for keys that only have the cover. */
  @property({ reflect: true }) outline: 'red' | 'none' = 'red';

  /** The cover is up and the keys work. */
  @property({ type: Boolean, reflect: true }) open = false;

  private toggle() {
    if (this.emit('update', { open: !this.open }, true)) this.open = !this.open;
  }

  protected override render() {
    const [start, end] = ['start', 'end'].map((slot) => Number(Boolean(this.querySelector(`:scope > [slot=${slot}]`)))) as [number, number];
    const corners = start + end * 2;
    const { whole, rim } = shapes[corners]!;
    const words = this.outline !== 'none';
    // One button lifts the cover and closes it, so focus stays on the cover. A second Enter closes it again and never lands on a key.
    return html`<slot name="start" @slotchange=${() => this.requestUpdate()}></slot>
      <button class="lid" style="--whole:${whole}" aria-label="${this.open ? 'Close' : 'Lift'} the cover over ${this.label}" @click=${this.toggle}></button>
      <div class="set">
        ${words ? html`<span class="name">${this.label}</span>` : nothing}
        <div class="grid ${corners ? 'corners' : ''}" style="--columns:${this.columns}" ?inert=${!this.open}><slot></slot></div>
        ${words && this.labelBelow ? html`<span class="name below">${this.labelBelow}</span>` : nothing}
      </div>
      <div class="cover"><i class="glass" style="clip-path:${whole}"></i><i class="rim" style="clip-path:${rim}"></i></div>
      <slot name="end" @slotchange=${() => this.requestUpdate()}></slot>`;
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
