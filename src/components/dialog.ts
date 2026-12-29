import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, m, QdElement, type, u } from '../base.ts';

/**
 * A message that takes over one screen. It stops at that screen's edge on purpose: three people share three screens, and a
 * question for one of them must not lock the other two.
 *
 * @element qd-dialog
 * @slot - The message.
 * @slot actions - The answers: `qd-button` elements, the one that goes on first.
 * @fires {CustomEvent<null>} dismiss - Emitted when Escape is pressed. Cancel it to keep the dialog open.
 */
export class QdDialog extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        position: absolute;
        inset: 0;
        z-index: 10;
        display: none;
        place-items: center;
        padding: ${u(32)};
        overflow: auto;
        background: color-mix(in srgb, ${c('canvas')} 94%, transparent);
      }
      :host([open]) {
        display: grid;
      }
      :host([open]) .box {
        animation: enter ${m('enter')} ${m('ease')};
      }
      @keyframes enter {
        from {
          opacity: 0;
          transform: translateY(${u(12)});
        }
      }
      .box {
        display: grid;
        justify-items: center;
        gap: ${u(20)};
        max-width: ${u(860)};
        text-align: center;
        outline: none;
      }
      .eyebrow {
        ${type('body')}
        color: ${c('rate')};
      }
      h2 {
        margin: 0;
        ${type('title', 'regular', 1.2)}
        text-wrap: balance;
        overflow-wrap: anywhere;
      }
      .state {
        ${type('heading', 'bold')}
        ${caps}
      }
      .message {
        ${type('heading', 'regular', 1.5)}
        color: ${c('text-soft')};
        text-wrap: balance;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: ${u(16)};
        margin-block-start: ${u(20)};
      }
    `,
  ];

  /** Shows it. Focus moves in, the rest of that screen stops answering, and focus goes back when it closes. */
  @property({ type: Boolean, reflect: true }) open = false;

  /** What the message is about. */
  @property() heading = '';

  /** The system or the group it belongs to, set in blue above the heading. */
  @property() eyebrow = '';

  /** The outcome in a few words, for example "Procedure complete". */
  @property() state = '';

  private back: HTMLElement | null = null;
  private quieted: HTMLElement[] = [];

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'dialog';
    this.ariaModal = 'true';
    this.addEventListener('keydown', this.key);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.key);
    this.wake();
  }

  private key = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this.open) return;
    event.stopPropagation();
    if (this.emit('dismiss', null, true)) this.open = false;
  };

  private wake() {
    for (const element of this.quieted) element.inert = false;
    this.quieted = [];
  }

  protected override updated(changed: PropertyValues<this>) {
    this.ariaLabel = this.heading;
    if (!changed.has('open')) return;
    if (this.open) {
      this.back = document.activeElement as HTMLElement | null;
      this.quieted = [...(this.parentElement?.children ?? [])].filter((child): child is HTMLElement => child !== this && child instanceof HTMLElement && !child.inert);
      for (const element of this.quieted) element.inert = true;
      this.renderRoot.querySelector<HTMLElement>('.box')?.focus();
    } else if (changed.get('open')) {
      this.wake();
      this.back?.focus();
      this.back = null;
    }
  }

  protected override render() {
    return html`<div class="box" tabindex="-1">
      ${this.eyebrow ? html`<span class="eyebrow">${this.eyebrow}</span>` : nothing}
      <h2>${this.heading}</h2>
      ${this.state ? html`<span class="state">${this.state}</span>` : nothing}
      <div class="message"><slot></slot></div>
      <div class="actions"><slot name="actions"></slot></div>
    </div>`;
  }
}

define('qd-dialog', QdDialog);

declare global {
  interface HTMLElementTagNameMap {
    'qd-dialog': QdDialog;
  }
}
