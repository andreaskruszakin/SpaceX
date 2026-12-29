import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, QdElement, type, u } from '../base.ts';
import './icon.ts';

/**
 * One radio link: who is at the other end, whether video and data are flowing, and the passes it runs over.
 *
 * @element qd-signal
 * @slot - `qd-pass` elements, one for each route.
 */
export class QdSignal extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: ${u(9)};
        color: ${c('rate')};
        transition: color ${m('change')} linear;
      }
      :host([down]) {
        color: ${c('text-faint')};
      }
      .ring {
        --qd-icon-size: ${u(36)};
        color: ${c('rate')};
      }
      .name {
        ${type('label', 'regular')}
        min-width: ${u(28)};
      }
      .flows {
        display: grid;
        --qd-icon-size: ${u(17)};
      }
    `,
  ];

  /** Who is at the other end, as the crew says it. Three or four letters. */
  @property() label = '';

  /** Nothing is getting through. The name and the arrows dim. */
  @property({ type: Boolean, reflect: true }) down = false;

  protected override render() {
    return html`<qd-icon class="ring" name="link"></qd-icon><span class="name">${this.label}</span
      ><span class="flows" aria-hidden="true"><qd-icon name="video"></qd-icon><qd-icon name="downlink"></qd-icon></span
      ><span class="sr">${this.down ? 'no signal' : 'connected'}</span><slot></slot>`;
  }
}

define('qd-signal', QdSignal);

/**
 * One route a link runs over, with the time left before it drops.
 *
 * @element qd-pass
 */
export class QdPass extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: inline-grid;
        justify-items: center;
        gap: ${u(2)};
        min-width: ${u(44)};
        margin-inline-start: ${u(6)};
        ${type('label', 'regular', 1.05)}
        color: ${c('rate')};
      }
      .track {
        width: 100%;
        height: ${u(3)};
        overflow: hidden;
        background: ${c('line')};
      }
      .left {
        height: 100%;
        background: ${c('rate')};
        transform-origin: 0 50%;
        transition: transform ${m('change')} linear;
      }
    `,
  ];

  /** The route, for example GND for ground stations or TDRS for the relay satellites. */
  @property() label = '';

  /** Seconds left on this pass. */
  @property({ type: Number }) seconds = 0;

  /** How much of the pass is left, 0 to 1. It fills the line between the time and the name. */
  @property({ type: Number }) left = 1;

  protected override render() {
    const whole = Math.max(0, Math.floor(this.seconds));
    const time = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
    return html`<span>${time}</span><span class="track" aria-hidden="true"><span class="left" style="display:block;transform:scaleX(${Math.min(1, Math.max(0, this.left))})"></span></span><span>${this.label || nothing}</span>`;
  }
}

define('qd-pass', QdPass);

declare global {
  interface HTMLElementTagNameMap {
    'qd-signal': QdSignal;
    'qd-pass': QdPass;
  }
}
