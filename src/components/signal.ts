import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, SpxElement, type, u } from '../base.ts';
import { Glide } from '../glide.ts';
import './icon.ts';

/**
 * One radio link: who is at the other end, whether video and data are flowing, and the passes it runs over.
 *
 * @element spx-signal
 * @slot - `spx-pass` elements, one for each route.
 */
export class SpxSignal extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: ${u(8)};
        color: ${c('rate')};
      }
      :host([down]) {
        color: ${c('text-faint')};
      }
      .ring {
        --spx-icon-size: ${u(36)};
        margin-inline-end: ${u(-2)};
        color: ${c('rate')};
      }
      .name {
        ${type('label', 'regular')}
      }
      .flows {
        display: grid;
        margin-inline-start: ${u(-1.5)};
        --spx-icon-size: ${u(19)};
      }
    `,
  ];

  /** Who is at the other end, as the crew says it. Three or four letters. */
  @property() label = '';

  /** Nothing is getting through. The name and the arrows dim. */
  @property({ type: Boolean, reflect: true }) down = false;

  protected override render() {
    return html`<spx-icon class="ring" name="link"></spx-icon><span class="name">${this.label}</span
      ><span class="flows" aria-hidden="true"><spx-icon name="video"></spx-icon><spx-icon name="downlink"></spx-icon></span
      ><span class="sr">${this.down ? 'no signal' : 'connected'}</span><slot></slot>`;
  }
}

define('spx-signal', SpxSignal);

/**
 * One route a link runs over, with the time left before it drops.
 *
 * @element spx-pass
 */
export class SpxPass extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        justify-items: center;
        gap: ${u(2.5)};
        margin-inline-start: ${u(11)};
        padding-block-start: ${u(4)};
        ${type('label', 'regular', 1.05)}
        color: ${c('rate')};
      }
      .track {
        width: calc(100% + ${u(2)});
        height: ${u(3)};
        overflow: hidden;
        background: ${c('line')};
      }
      .left {
        height: 100%;
        background: ${c('rate')};
        transform-origin: 0 50%;
      }
    `,
  ];

  /** The route, for example GND for ground stations or TDRS for the relay satellites. */
  @property() label = '';

  /** Seconds left on this pass. */
  @property({ type: Number }) seconds = 0;

  /** How much of the pass is left, 0 to 1. It fills the line between the time and the name. */
  @property({ type: Number }) left = 1;

  private readonly glide = new Glide(this, { share: 0 });

  protected override render() {
    const { share } = this.glide.to({ share: Math.min(1, Math.max(0, this.left)) });
    const whole = Math.max(0, Math.floor(this.seconds));
    const time = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
    return html`<span>${time}</span><span class="track" aria-hidden="true"><span class="left" style="display:block;transform:scaleX(${share})"></span></span><span>${this.label || nothing}</span>`;
  }
}

define('spx-pass', SpxPass);

declare global {
  interface HTMLElementTagNameMap {
    'spx-signal': SpxSignal;
    'spx-pass': SpxPass;
  }
}
