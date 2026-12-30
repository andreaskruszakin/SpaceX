import { css, html, nothing, svg } from 'lit';
import { property, state } from 'lit/decorators.js';
import { c, caps, control, define, m, SpxElement, type, u, wrapsControl } from '../base.ts';
import { arc, polar } from '../flight/geometry.ts';
import type { IconName } from '../icons/icons.ts';
import './icon.ts';

/** A finger that stays down sends a second pulse after `HOLD`, and one every `REPEAT` from then on. In milliseconds. */
const HOLD = 400;
const REPEAT = 200;

/** Half the pad, half the hole in its middle, and half the gap between two arms, in display px. */
const HALF = 128;
const HOLE = 49;
const GAP = 5;
const SIDE = HALF * 2 + 2;

export type HandAxis = 'right' | 'up' | 'forward' | 'pitch' | 'yaw' | 'roll';
/** One press: the axis it works on, which way, and how strong. */
export interface Pulse {
  axis: HandAxis;
  way: 1 | -1;
  size: 'small' | 'large';
}

interface Part {
  name: string;
  axis: HandAxis;
  way: 1 | -1;
  key: string;
}
interface Key extends Part {
  icon: IconName;
  word: string;
}

const KINDS: Record<'translation' | 'rotation', { label: string; arms: readonly Part[]; keys: readonly Key[] }> = {
  translation: {
    label: 'Translation',
    // Clockwise from the top, which is also how they are drawn.
    arms: [
      { name: 'Move up', axis: 'up', way: 1, key: 'ArrowUp' },
      { name: 'Move right', axis: 'right', way: 1, key: 'ArrowRight' },
      { name: 'Move down', axis: 'up', way: -1, key: 'ArrowDown' },
      { name: 'Move left', axis: 'right', way: -1, key: 'ArrowLeft' },
    ],
    keys: [
      { name: 'Move back', axis: 'forward', way: -1, key: 'PageDown', icon: 'minus', word: 'Back' },
      { name: 'Move forward', axis: 'forward', way: 1, key: 'PageUp', icon: 'plus', word: 'Forward' },
    ],
  },
  rotation: {
    label: 'Rotation',
    arms: [
      { name: 'Pitch up', axis: 'pitch', way: 1, key: 'ArrowUp' },
      { name: 'Yaw right', axis: 'yaw', way: 1, key: 'ArrowRight' },
      { name: 'Pitch down', axis: 'pitch', way: -1, key: 'ArrowDown' },
      { name: 'Yaw left', axis: 'yaw', way: -1, key: 'ArrowLeft' },
    ],
    keys: [
      { name: 'Roll left', axis: 'roll', way: -1, key: 'PageDown', icon: 'roll-left', word: 'Roll' },
      { name: 'Roll right', axis: 'roll', way: 1, key: 'PageUp', icon: 'roll-right', word: 'Roll' },
    ],
  },
};

const n = (value: number) => Number(value.toFixed(2));
const at = (r: number, degrees: number) => polar(0, 0, r, degrees).map(n).join(' ');
/** How far round a ring its sides are, when the gap between two of them is as wide on the inside as on the outside. */
const side = (r: number) => 45 - (Math.asin(GAP / r) * 180) / Math.PI;
/** `px` along a circle, in degrees. */
const over = (px: number, r: number) => ((px / r) * 180) / Math.PI;

/** The arm at the top. The three others are the same one, turned. Moving has a square pad and turning a round one, so a hand tells them apart. */
const ARMS = {
  translation: (() => {
    const [out, inn] = [HALF - GAP * Math.SQRT2, HOLE - GAP * Math.SQRT2];
    return `M${n(4 - out)} ${-HALF}H${n(out - 4)}Q${n(out)} ${-HALF} ${n(out - 3)} ${3 - HALF}L${n(inn + 3)} ${-HOLE - 3}Q${n(inn)} ${-HOLE} ${n(inn - 4)} ${-HOLE}H${n(4 - inn)}Q${n(-inn)} ${-HOLE} ${n(-inn - 3)} ${-HOLE - 3}L${n(3 - out)} ${3 - HALF}Q${n(-out)} ${-HALF} ${n(4 - out)} ${-HALF}Z`;
  })(),
  rotation: (() => {
    const [out, inn] = [side(HALF) - over(4, HALF), side(HOLE) - over(4, HOLE)];
    return `M${at(HALF, -out)}A${HALF} ${HALF} 0 0 1 ${at(HALF, out)}Q${at(HALF, side(HALF))} ${at(HALF - 4, side(HALF - 4))}L${at(HOLE + 4, side(HOLE + 4))}Q${at(HOLE, side(HOLE))} ${at(HOLE, inn)}A${HOLE} ${HOLE} 0 0 0 ${at(HOLE, -inn)}Q${at(HOLE, -side(HOLE))} ${at(HOLE + 4, -side(HOLE + 4))}L${at(HALF - 4, -side(HALF - 4))}Q${at(HALF, -side(HALF))} ${at(HALF, -out)}Z`;
  })(),
};
const GLYPHS = { translation: 'M-31 -80.5L0 -96.5L31 -80.5', rotation: `${arc(0, 0, 87, -23, 23)}M-7.5 -94.5L0 -103L7.5 -94.5` };

/** The box of each arm in the pad, clockwise from the top: left, top, width, height. A round one comes further in at its two ends. */
const boxes = (deep: number) =>
  [
    [0, 0, SIDE, deep],
    [SIDE - deep, 0, deep, SIDE],
    [0, SIDE - deep, SIDE, deep],
    [0, 0, deep, SIDE],
  ] as const;
const BOXES = { translation: boxes(HALF - HOLE + 2), rotation: boxes(HALF - HOLE * Math.SQRT1_2 + 2) };
/** A finger is heard by the arm it is on and by half of the gap round it. The box is `deep`, and its corners belong to the arms beside it. */
const HEARS = Object.fromEntries(
  Object.entries(BOXES).map(([kind, [[, , , deep]]]) => {
    const [near, far] = [deep, SIDE - deep].map((cut) => `${n((cut / SIDE) * 100)}%`);
    return [kind, [`0 0,100% 0,${far} 100%,${near} 100%`, `100% 0,100% 100%,0 ${far},0 ${near}`, `100% 100%,0 100%,${near} 0,${far} 0`, `0 100%,0 0,100% ${near},100% ${far}`].map((points) => `polygon(${points})`)];
  }),
) as Record<keyof typeof BOXES, string[]>;

/**
 * Flies the craft by hand. `translation` moves it and `rotation` turns it, and a cockpit has one of each, left and right. Every
 * press is one short pulse of the thrusters, and nothing takes it back: a craft that moves keeps moving until a press the
 * other way.
 *
 * @element spx-hand-control
 * @fires {CustomEvent<Pulse>} pulse - Emitted for every pulse, and again and again while the finger stays down. `axis` is `right`, `up` or `forward`, or `pitch`, `yaw` or `roll`. `way` is 1 or -1. `size` is `small` or `large`.
 * @fires {CustomEvent<{ value: 'small' | 'large' }>} update - Emitted when the middle changes how strong a pulse is. Cancel it to keep the current one.
 */
export class SpxHandControl extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        width: ${u(SIDE)};
      }
      .label {
        ${type('label')}
        ${caps}
        color: ${c('text-soft')};
        height: 1lh;
        margin-block-end: ${u(12)};
        overflow: hidden;
        text-align: center;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pad {
        position: relative;
        height: ${u(SIDE)};
      }
      button {
        /* A finger that rests here and slips flies the craft and doesn't scroll the page. */
        touch-action: none;
      }
      .arm {
        position: absolute;
        color: ${c('text')};
        transition: transform var(--travel) ${m('ease')};
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
      }
      .face {
        fill: ${c('surface')};
        stroke: ${c('line')};
        stroke-width: 2;
        transition:
          fill ${m('press')} linear,
          stroke ${m('press')} linear;
      }
      .glyph {
        fill: none;
        stroke: currentColor;
        stroke-width: 3.2;
      }
      .size,
      .keys button {
        ${control}
      }
      .size {
        position: absolute;
        inset: 0;
        display: grid;
        place-content: center;
        justify-items: center;
        gap: ${u(6)};
        width: ${u(84)};
        height: ${u(84)};
        margin: auto;
        ${type('fine', 'bold')}
        ${caps}
      }
      .size i {
        display: grid;
        place-items: center;
        height: ${u(24)};
      }
      .size i::before {
        content: '';
        width: ${u(24)};
        height: ${u(24)};
        border-radius: ${u(2)};
        background: currentColor;
        transform: scale(0.46);
        transition: transform ${m('change')} ${m('ease')};
      }
      :host([kind='rotation']) .size,
      :host([kind='rotation']) .size i::before {
        border-radius: 50%;
      }
      :host([size='large']) .size {
        border-color: ${c('caution')};
        color: ${c('caution')};
      }
      :host([size='large']) .size i::before {
        transform: none;
      }
      .keys {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: ${u(GAP * 2)};
        margin-block-start: ${u(GAP * 2)};
      }
      .keys button {
        display: grid;
        place-content: center;
        justify-items: center;
        gap: ${u(2)};
        height: ${u(64)};
        ${type('fine', 'bold')}
        ${caps}
        --spx-icon-size: ${u(28)};
      }
      @media (hover: hover) {
        .arm:hover:not(:disabled) .face {
          fill: ${c('field')};
        }
        :is(.size, .keys button):hover:not(:disabled) {
          background: ${c('field')};
        }
      }
      .size:active:not(:disabled) {
        background: ${c('raised')};
        transform: scale(0.97);
      }
      /* A hand is on it and the thrusters are firing. */
      .held.arm {
        color: ${c('text-invert')};
      }
      .held.arm:not(:disabled) .face {
        fill: ${c('text')};
        stroke: ${c('text')};
      }
      .keys .held:not(:disabled) {
        border-color: ${c('text')};
        background: ${c('text')};
        color: ${c('text-invert')};
      }
      .held:not(:disabled) {
        transform: scale(0.97);
      }
      button:disabled {
        border-color: ${c('line-soft')};
        color: ${c('text-faint')};
      }
      .size:disabled,
      .keys button:disabled {
        background: ${c('canvas')};
      }
      button:disabled .face {
        fill: ${c('canvas')};
        stroke: ${c('line-soft')};
      }
    `,
  ];

  /**
   * - `translation`: moves the craft without turning it. The square pad, for the left hand.
   * - `rotation`: turns the craft where it is. The round pad, for the right hand.
   */
  @property({ reflect: true }) kind: 'translation' | 'rotation' = 'translation';

  /** The words over the pad. Without it they are Translation or Rotation. */
  @property() label = '';

  /** How strong one pulse is. The middle of the pad changes it. What `small` and `large` come to is up to the craft. */
  @property({ reflect: true }) size: 'small' | 'large' = 'small';

  /** Nobody can fly by hand now, for example because the craft is docked. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** The part a finger or a key holds down. */
  @state() private held?: Part;

  private timer?: ReturnType<typeof setTimeout>;
  /** What holds it: a pointer's number, or the name of a key. */
  private by?: number | string;

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stop();
  }

  protected override updated() {
    if (this.disabled && this.held) this.stop();
  }

  private send({ axis, way }: Part) {
    this.emit<Pulse>('pulse', { axis, way, size: this.size });
  }

  private start(part: Part, by: number | string) {
    this.stop();
    this.held = part;
    this.by = by;
    const go = (wait: number) => {
      this.send(part);
      this.timer = setTimeout(() => go(REPEAT), wait);
    };
    // Heard before the first pulse goes out, since what the page does with that can take the pad away.
    addEventListener('pointerup', this.lift, true);
    addEventListener('pointercancel', this.lift, true);
    addEventListener('blur', this.stop);
    go(HOLD);
  }

  private stop = () => {
    clearTimeout(this.timer);
    this.held = undefined;
    this.by = undefined;
    removeEventListener('pointerup', this.lift, true);
    removeEventListener('pointercancel', this.lift, true);
    removeEventListener('blur', this.stop);
  };

  /** Another finger may be on the other pad. */
  private lift = (event: PointerEvent) => {
    if (event.pointerId === this.by) this.stop();
  };

  private grab(event: PointerEvent, part: Part) {
    if (event.button === 0) this.start(part, event.pointerId);
  }

  /** Enter, Space and a screen reader arrive as a click with no pointer behind it. A finger has already been counted on the way down. */
  private tap(event: MouseEvent, part: Part) {
    if (event.detail === 0) this.send(part);
  }

  private down(event: KeyboardEvent) {
    const { arms, keys } = KINDS[this.kind];
    const part = [...arms, ...keys].find(({ key }) => key === event.key);
    if (!part || this.disabled || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) this.start(part, event.key);
  }

  private up(event: KeyboardEvent) {
    if (event.key === this.by) this.stop();
  }

  private turn() {
    const value = this.size === 'large' ? 'small' : 'large';
    if (this.emit('update', { value }, true)) this.size = value;
  }

  private pressed(part: Part) {
    return {
      tab: this.held === part ? 'held' : '',
      down: (event: PointerEvent) => this.grab(event, part),
      click: (event: MouseEvent) => this.tap(event, part),
    };
  }

  protected override render() {
    const kind = this.kind === 'rotation' ? 'rotation' : 'translation';
    const { label, arms, keys } = KINDS[kind];
    const quiet = (event: Event) => event.preventDefault();
    return html`<div class="label" aria-hidden="true">${this.label || label}</div>
      <div role="group" aria-label=${this.label || label} @keydown=${this.down} @keyup=${this.up} @focusout=${() => typeof this.by === 'string' && this.stop()}>
        <div class="pad">
          ${arms.map((part, i) => {
            const [x, y, wide, high] = BOXES[kind][i]!;
            const { tab, down, click } = this.pressed(part);
            return html`<button
              class="arm ${tab}"
              style="left:${n((x / SIDE) * 100)}%;top:${n((y / SIDE) * 100)}%;width:${n((wide / SIDE) * 100)}%;height:${n((high / SIDE) * 100)}%;clip-path:${HEARS[kind][i]}"
              tabindex="-1"
              aria-label=${part.name}
              aria-keyshortcuts=${part.key}
              ?disabled=${this.disabled}
              @pointerdown=${down}
              @pointerleave=${this.lift}
              @contextmenu=${quiet}
              @click=${click}
            >
              <svg viewBox="${x - SIDE / 2} ${y - SIDE / 2} ${wide} ${high}" aria-hidden="true">${svg`<g transform="rotate(${i * 90})"><path class="face" d=${ARMS[kind]}/><path class="glyph" d=${GLYPHS[kind]}/></g>`}</svg>
            </button>`;
          })}
          <button class="size" aria-label="${this.size === 'large' ? 'Large' : 'Small'} pulses" ?disabled=${this.disabled} @click=${this.turn}><i></i>${this.size === 'large' ? 'Large' : 'Small'}</button>
        </div>
        <div class="keys">
          ${keys.map((part) => {
            const { tab, down, click } = this.pressed(part);
            return html`<button
              class=${tab || nothing}
              aria-label=${part.name}
              aria-keyshortcuts=${part.key}
              ?disabled=${this.disabled}
              @pointerdown=${down}
              @pointerleave=${this.lift}
              @contextmenu=${quiet}
              @click=${click}
            >
              <spx-icon name=${part.icon}></spx-icon>${part.word}
            </button>`;
          })}
        </div>
      </div>`;
  }
}

define('spx-hand-control', SpxHandControl);

declare global {
  interface HTMLElementTagNameMap {
    'spx-hand-control': SpxHandControl;
  }
}
