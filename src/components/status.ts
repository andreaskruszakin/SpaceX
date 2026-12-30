import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { arrives, c, caps, define, m, SpxArrival, SpxElement, statusTones, type, u, wrapsControl } from '../base.ts';
import { clock } from '../flight/format.ts';
import type { IconName } from '../icons/icons.ts';
import { line } from '../tokens/index.ts';
import './icon.ts';

/** What an activity can be doing, with the glyph for each. */
export const ACTIVITIES = { running: 'running', waiting: 'waiting', manual: 'manual', done: 'done', pending: 'pending' } as const satisfies Record<string, IconName>;
export type Activity = keyof typeof ACTIVITIES;

/**
 * What a phase or a procedure is doing, in one word with its glyph, and the time it has left.
 *
 * @element spx-status
 */
export class SpxStatus extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        justify-items: end;
        gap: ${u(2)};
        --spx-icon-size: ${u(38)};
      }
      .word {
        display: inline-flex;
        align-items: center;
        ${type('body', 'bold', 1.1)}
        ${caps}
        white-space: nowrap;
      }
      .time {
        ${type('body', 'regular', 1.1)}
        color: ${c('text-soft')};
        /* Hangs from the word and not from the glyph. */
        padding-inline-end: ${u(49)};
      }
      :host([look='line']) {
        color: ${c('rate')};
        --spx-icon-size: ${u(23.4)};
      }
      :host([look='line']) .word {
        gap: ${u(3)};
        ${type('body', 'bold', 1.1)}
      }
    `,
  ];

  /** What it is doing. */
  @property({ reflect: true }) state: Activity = 'running';

  /** Replaces the word, for a longer line such as "Section 2: in progress". */
  @property() label = '';

  /** Seconds left. */
  @property({ type: Number }) seconds?: number;

  /** `word` stands beside a title. `line` is blue and sits above one. */
  @property({ reflect: true }) look: 'word' | 'line' = 'word';

  protected override render() {
    return html`<span class="word">${this.label || this.state}<spx-icon name=${this.look === 'line' && this.state === 'running' ? 'active' : ACTIVITIES[this.state]}></spx-icon></span>
      ${this.seconds === undefined ? nothing : html`<span class="time">${clock(this.seconds, true)}</span>`}`;
  }
}

define('spx-status', SpxStatus);

/**
 * One alert: what is wrong, since when, and whether the crew has seen it. Only its glyph flashes, and only until it is
 * acknowledged, because flashing words can't be read.
 *
 * @element spx-alert
 * @slot - What is wrong, in the fewest words that name the system.
 * @fires {CustomEvent<null>} acknowledge - Emitted when someone presses an alert that hasn't been seen. Cancel it to keep it flashing.
 */
export class SpxAlert extends SpxArrival {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    statusTones,
    arrives(8, 'arrive'),
    css`
      :host {
        display: block;
        --spx-icon-size: ${u(26)};
      }
      button {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) fit-content(50%);
        align-items: center;
        gap: ${u(12)};
        width: 100%;
        min-height: ${u(64)};
        padding: ${u(8)} ${u(14)};
        border-inline-start: ${u(line.active)} solid var(--tone-line);
        background: ${c('surface')};
        ${type('body', 'bold', 1.2)}
        transition: background-color ${m('press')} linear;
      }
      :host([acknowledged]) button {
        background: transparent;
        border-inline-start-width: ${u(line.control)};
        font-weight: 400;
        cursor: default;
      }
      .text {
        overflow-wrap: anywhere;
      }
      spx-icon {
        color: var(--tone-line);
      }
      :host(:not([acknowledged])) spx-icon {
        animation: flash ${m('flash-slow')} steps(1, end) infinite;
      }
      @keyframes flash {
        70% {
          opacity: 0;
        }
      }
      .time {
        ${type('label')}
        color: ${c('text-soft')};
        overflow-wrap: anywhere;
      }
    `,
  ];

  /** How bad it is. `warning` means act now, `caution` means look soon, `rate` is advice. */
  @property({ reflect: true }) status: 'warning' | 'caution' | 'rate' = 'caution';

  /** Since when, already formatted. */
  @property() time = '';

  /** Someone has seen it. It stays in the list and goes quiet. */
  @property({ type: Boolean, reflect: true }) acknowledged = false;

  private press() {
    if (!this.acknowledged && this.emit('acknowledge', null, true)) this.acknowledged = true;
  }

  protected override render() {
    const word = this.status === 'warning' ? 'Warning' : this.status === 'rate' ? 'Advice' : 'Caution';
    return html`<button aria-disabled=${this.acknowledged} @click=${this.press}>
      <spx-icon name=${this.status === 'warning' ? 'emergency' : 'interrupt'} label=${word}></spx-icon>
      <span class="text"><slot></slot></span>
      <span class="time">${this.time}</span>
      <span class="sr">${this.acknowledged ? 'seen' : 'press to acknowledge'}</span>
    </button>`;
  }
}

define('spx-alert', SpxAlert);

declare global {
  interface HTMLElementTagNameMap {
    'spx-status': SpxStatus;
    'spx-alert': SpxAlert;
  }
}
