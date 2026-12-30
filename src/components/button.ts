import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, control, define, m, SpxElement, type, u, wrapsControl } from '../base.ts';
import { arm, ARMED_FOR, disarm, type Armable } from '../flight/command.ts';
import type { IconName } from '../icons/icons.ts';
import { line, shape } from '../tokens/index.ts';
import './icon.ts';

/**
 * Something to press. A command to the craft is a kind of its own: pressing it only arms it, and nothing is sent until
 * someone presses Execute.
 *
 * @element spx-button
 * @slot - The words. Say what happens: "Initiate suit leak check".
 * @cssprop [--spx-button-size=68 display px] - Side of a glyph-only button.
 * @fires {CustomEvent<null>} arm - Emitted when a `command` or a `halt` is pressed and starts waiting for Execute. Cancel it to refuse.
 * @fires {CustomEvent<null>} execute - Emitted when an Execute key confirms an armed command. Send the command here.
 * @fires {CustomEvent<null>} disarm - Emitted when Cancel, a second press or 30 seconds without an answer lets an armed command go.
 */
export class SpxButton extends SpxElement implements Armable {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        justify-items: center;
        gap: ${u(13.5)};
        --spx-icon-size: ${u(30)};
      }
      button {
        ${control}
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: ${u(12)};
        width: 100%;
        min-width: ${u(shape.target)};
        min-height: ${u(72)};
        padding: ${u(8)} ${u(28)};
        ${type('label', 'bold', 1.2)}
        ${caps}
        text-align: center;
      }
      :host([kind='command']) button {
        border-color: ${c('line-strong')};
      }
      :host([kind='halt']) button {
        border-color: ${c('warning')};
      }
      :host([kind='halt']) spx-icon {
        color: ${c('warning')};
      }
      :host([kind='pill']) button {
        border-radius: 999px;
        border-color: ${c('line')};
        background: transparent;
        position: relative;
      }
      /* The word sits in the middle of a pill and the glyph keeps to its left end, with room for it on both sides. */
      :host([kind='pill']) button:not(.bare):has(spx-icon) {
        padding-inline: ${u(62)};
      }
      :host([kind='pill']) button:not(.bare) spx-icon {
        position: absolute;
        inset-inline-start: ${u(21.4)};
      }
      /* What goes to the craft keeps its dots close, and the words stand a little to the left of the middle. */
      :host(:is([kind='command'], [kind='halt'])) button {
        gap: ${u(6)};
        padding-inline: ${u(23)} ${u(38)};
        --spx-icon-size: ${u(33)};
      }
      .bare {
        width: var(--spx-button-size, ${u(68)});
        min-width: 0;
        min-height: var(--spx-button-size, ${u(68)});
        padding: 0;
      }
      @media (hover: hover) {
        button:hover:not(:disabled) {
          background: ${c('field')};
        }
      }
      button:active:not(:disabled) {
        background: ${c('raised')};
        transform: scale(0.98);
      }
      :host([selected]) button,
      :host([armed]) button {
        border-color: ${c('text')};
        background: ${c('text')};
        color: ${c('text-invert')};
      }
      :host([armed][kind='halt']) button {
        border-color: ${c('warning')};
        color: var(--spx-halt-on, ${c('guard')});
      }
      :host([armed][kind='halt']) spx-icon {
        color: inherit;
      }
      :host([armed]) button {
        position: relative;
      }
      /* The edge fills once while the command waits. When it is full, the command lets go. */
      .waits {
        position: absolute;
        inset: calc(-1 * ${u(line.control)});
        width: calc(100% + 2 * ${u(line.control)});
        height: calc(100% + 2 * ${u(line.control)});
        fill: none;
        pointer-events: none;
      }
      .waits rect {
        /* Half of the stroke's width inside, so all of it lies on the button. */
        x: calc(${u(line.frame)} / 2);
        y: calc(${u(line.frame)} / 2);
        width: calc(100% - ${u(line.frame)});
        height: calc(100% - ${u(line.frame)});
        rx: ${u(shape.control)};
        stroke: ${c('rate')};
        stroke-width: ${u(line.frame)};
        stroke-dasharray: 1 2;
        stroke-dashoffset: 1;
        animation: wait var(--hold) linear forwards;
      }
      @keyframes wait {
        to {
          stroke-dashoffset: 0;
        }
      }
      /* Sent, and the craft is on it. There is nothing to press until it is done. */
      :host([running]) button {
        background: ${c('raised')};
        cursor: default;
        transform: none;
      }
      :host([running]) spx-icon {
        color: ${c('fill')};
        animation: takes ${m('enter')} ${m('ease')};
      }
      @keyframes takes {
        from {
          opacity: 0;
          transform: scale(0.6);
        }
      }
      button:disabled {
        background: ${c('canvas')};
        color: ${c('text-faint')};
      }
      button:disabled spx-icon {
        color: inherit;
      }
      .caption {
        ${type('label', 'bold')}
        ${caps}
        white-space: nowrap;
      }
      /* Under a button that is switched off the words are the reason, so they read as a sentence. */
      :host([disabled]) .caption {
        text-transform: none;
      }
    `,
  ];

  /**
   * - `outline`: works on the screen itself. The default.
   * - `command`: goes to the craft. Four dots, and it waits for Execute.
   * - `halt`: stops something that is running. Red outline, and it waits for Execute.
   * - `pill`: opens settings for what is on the screen.
   */
  @property({ reflect: true }) kind: 'outline' | 'command' | 'halt' | 'pill' = 'outline';

  /** A glyph before the words, or alone when there are no words. `command` and `halt` bring their own. */
  @property() icon?: IconName;

  /** Names a button that has a glyph and no words. */
  @property() label = '';

  /** Words under the button: what a glyph means, or why the button is switched off. */
  @property() caption = '';

  /** On, for a button that stays on. Drawn white. */
  @property({ type: Boolean, reflect: true }) selected = false;

  /** Pressed, and waiting for Execute. Set it to false to let the command go, for example when what it is about has changed. Hiding the button does the same. */
  @property({ type: Boolean, reflect: true }) armed = false;

  /** The command is being carried out. Set it after `execute` and take it off when the craft, or whatever it went to, reports that it is done. Nothing can be pressed meanwhile. */
  @property({ type: Boolean, reflect: true }) running = false;

  /** Can't be used now. Say why beside it. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  private get sends() {
    return this.kind === 'command' || this.kind === 'halt';
  }

  /** The kind it was armed as. */
  private as?: string;

  /** Execute sends what was armed. Switched off, hidden, let go or turned into another kind, there is nothing left to send. */
  private get stands() {
    return this.armed && this.sends && !this.disabled && !this.running && this.kind === this.as && this.isConnected && this.checkVisibility();
  }

  /** A button that is hidden, or stands in something that is, loses its size. Nobody could see what they would send, so it is let go. */
  private unseen?: ResizeObserver;

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.unseen?.disconnect();
    if (this.armed) disarm(this);
  }

  protected override updated() {
    if (this.armed) {
      this.as ??= this.kind;
      this.unseen ??= new ResizeObserver(() => this.armed && !this.checkVisibility() && disarm(this));
      this.unseen.observe(this);
    } else this.unseen?.disconnect();
    if (this.stands) arm(this);
    else {
      disarm(this);
      this.armed = false;
      this.as = undefined;
    }
  }

  private press() {
    if (!this.sends || this.running) return;
    if (this.armed) disarm(this);
    else if (this.emit('arm', null, true)) {
      this.as = this.kind;
      arm(this);
    }
  }

  /** Called by the Execute key. The page may have changed the button a moment ago, so it looks once more. */
  confirm() {
    if (!this.stands) return this.release();
    this.armed = false;
    this.as = undefined;
    this.emit('execute', null);
  }

  /** Called by Cancel, by another command being armed, and after 30 seconds. */
  release() {
    this.armed = false;
    this.as = undefined;
    this.emit('disarm', null);
  }

  protected override render() {
    const icon = this.sends ? (this.running ? 'busy' : 'command') : this.icon;
    const bare = Boolean(icon) && Boolean(this.label);
    return html`<button
        class=${bare ? 'bare' : nothing}
        ?disabled=${this.disabled}
        aria-label=${this.label || nothing}
        aria-disabled=${this.running && this.sends ? 'true' : nothing}
        aria-pressed=${this.sends ? this.armed : this.selected || nothing}
        @click=${this.press}
      >
        ${icon ? html`<spx-icon name=${icon}></spx-icon>` : nothing}${bare ? nothing : html`<slot></slot>`}${this.armed ? html`<svg class="waits" style="--hold:${ARMED_FOR}ms" aria-hidden="true"><rect pathLength="1" /></svg>` : nothing}</button>
      ${this.caption ? html`<span class="caption" aria-hidden="true">${this.caption}</span>` : nothing}
      <span class="sr" role="status">${this.armed ? 'Armed. Press Execute to send, or Cancel.' : this.running ? 'Being carried out.' : ''}</span>`;
  }
}

define('spx-button', SpxButton);

declare global {
  interface HTMLElementTagNameMap {
    'spx-button': SpxButton;
  }
}
