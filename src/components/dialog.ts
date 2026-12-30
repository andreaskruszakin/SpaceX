import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, m, SpxElement, type, u } from '../base.ts';

/** What has focus, looked up through every shadow root on the way. */
const focused = () => {
  let at = document.activeElement;
  while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement;
  return at as HTMLElement | null;
};

/** Whether something is inside an element, a shadow root on the way included. */
const inside = (outer: Node, node: Node | null) => {
  while (node && node !== outer) node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  return node === outer;
};

/** Every open dialog on the page, the newest last. */
const waiting: SpxDialog[] = [];

/** What each screen has switched off, so that nothing else is switched on again. */
const quiet = new WeakMap<ParentNode, Set<HTMLElement>>();

/** On a screen with an open dialog only the newest one answers. */
const settle = (screen: ParentNode) => {
  const top = waiting.findLast((dialog) => dialog.parentNode === screen);
  const off = quiet.get(screen) ?? new Set();
  quiet.set(screen, off);
  for (const child of off) {
    if (top && child !== top && child.parentNode === screen) continue;
    child.inert = false;
    off.delete(child);
  }
  if (!top) return;
  for (const child of screen.children) {
    if (child === top || !(child instanceof HTMLElement) || child.inert) continue;
    child.inert = true;
    off.add(child);
  }
};

/**
 * A message that takes over one screen. It stops at that screen's edge on purpose: three people share three screens, and a
 * question for one of them must not lock the other two.
 *
 * @element spx-dialog
 * @slot - The message.
 * @slot actions - The answers: `spx-button` elements, the one that goes on first.
 * @fires {CustomEvent<null>} dismiss - Emitted when Escape is pressed. Cancel it to keep the dialog open.
 */
export class SpxDialog extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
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
        opacity: 0;
        pointer-events: none;
      }
      /* A closed dialog on a page whose code is still coming would hold on to being seen, so only one that was open does. */
      :host(:state(used)) {
        transition:
          opacity ${m('leave')} ${m('ease')},
          display ${m('leave')} allow-discrete;
      }
      :host([open]) {
        display: grid;
        opacity: 1;
        pointer-events: auto;
        transition: opacity ${m('enter')} ${m('ease')};
      }
      /* Under the one that answers, wherever it stands in the page. */
      :host([inert]) {
        z-index: 9;
      }
      .box {
        display: grid;
        justify-items: center;
        gap: ${u(20)};
        max-width: ${u(860)};
        text-align: center;
        outline: none;
        /* It grows out of what opened it, and goes back there. */
        transform: scale(0.96);
        transition: transform ${m('leave')} ${m('ease')};
      }
      :host([open]) .box {
        transform: none;
        transition-duration: ${m('enter')};
      }
      @starting-style {
        :host([open]) {
          opacity: 0;
        }
        :host([open]) .box {
          transform: scale(0.96);
        }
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

  private readonly states = this.attachInternals().states;
  private screen: ParentNode | null = null;
  private back: HTMLElement | null = null;
  private watch?: MutationObserver;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'dialog';
    this.ariaModal = 'true';
    this.addEventListener('keydown', this.key);
    // Moved to another screen while open, or opened while it was off the page. The first time round `updated` does this.
    if (this.hasUpdated && this.open) this.enter();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.key);
    this.leave();
  }

  private key = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this.open) return;
    event.stopPropagation();
    if (this.emit('dismiss', null, true)) this.open = false;
  };

  private enter() {
    const screen = this.parentNode;
    if (this.screen || !screen || !this.isConnected) return;
    this.states.add('used');
    this.screen = screen;
    this.back = focused();
    waiting.push(this);
    settle(screen);
    this.watch = new MutationObserver(() => settle(screen));
    this.watch.observe(screen, { childList: true });
    const box = this.renderRoot.querySelector<HTMLElement>('.box');
    if (!box) return;
    if (this.back && this.back !== document.body) {
      // It is drawn a little smaller while it comes in. Around its middle that leaves the middle where it is.
      box.style.transformOrigin = '';
      const [from, own] = [this.back.getBoundingClientRect(), box.getBoundingClientRect()];
      box.style.transformOrigin = `calc(50% + ${from.x + from.width / 2 - own.x - own.width / 2}px) calc(50% + ${from.y + from.height / 2 - own.y - own.height / 2}px)`;
    }
    box.focus();
  }

  private leave() {
    const { screen, back } = this;
    if (!screen) return;
    this.watch?.disconnect();
    this.screen = this.back = null;
    waiting.splice(waiting.indexOf(this), 1);
    // One that was opened from inside this one goes back to where this one came from.
    for (const dialog of waiting) if (inside(this, dialog.back)) dialog.back = back;
    settle(screen);
    // Someone who has gone on to another screen meanwhile stays there.
    if (this.matches(':focus-within') || !document.activeElement || document.activeElement === document.body) back?.focus();
  }

  protected override updated(changed: PropertyValues<this>) {
    this.nameIt(this.heading);
    if (!changed.has('open')) return;
    if (this.open) this.enter();
    else this.leave();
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

define('spx-dialog', SpxDialog);

declare global {
  interface HTMLElementTagNameMap {
    'spx-dialog': SpxDialog;
  }
}
