import { css, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, SpxElement, type, u } from '../base.ts';
import { sweep } from '../glide.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * One screen: the 16 to 9 ground, the frame with its two cut corners, and the bar underneath. Everything inside is sized in
 * display px, so the whole screen scales with the width it is given, like a picture.
 *
 * @element spx-display
 * @slot - The screen itself. It fills the frame.
 * @slot top - The telemetry strip, a `spx-strip`.
 * @slot bar - The bar along the bottom, a `spx-bar`.
 * @fires {CustomEvent<void>} wake - Emitted when a sleeping screen is tapped.
 */
export class SpxDisplay extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: block;
        container-type: inline-size;
        color: ${c('text')};
        /* What you draw inside with light-dark() follows the display, whatever the page around it does. */
        color-scheme: var(--spx-scheme);
        --spx-type-floor: 0px;
      }
      .stage {
        --spx-u: calc(100cqw / 1920);
        --cut: ${u(shape.chamfer)};
        --w: ${u(line.frame)};
        position: relative;
        aspect-ratio: 16 / 9;
        overflow: hidden;
        background: ${c('bar')};
        border-radius: ${u(6)};
        /* Your own words inside a screen start as body text. */
        ${type('body', 'regular', 1.4)}
      }
      .frame,
      .ground {
        position: absolute;
        clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--cut)), calc(100% - var(--cut)) 100%, var(--cut) 100%, 0 calc(100% - var(--cut)));
        border-radius: ${u(10)} ${u(10)} 0 0;
      }
      .frame {
        inset: ${u(7)} ${u(7)} ${u(71)};
        background: ${c('line-strong')};
        opacity: 0.8;
      }
      .ground {
        /* A 45° cut keeps an even line when the inner cut is shorter by 0.586 of the line's width. */
        --cut: calc(${u(shape.chamfer)} - 0.586 * var(--w));
        inset: ${u(10)} ${u(10)} ${u(74)};
        /* The cut corners stay, and between them the clip reaches over the frame's line, where a dock marks its place. */
        clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--cut)), calc(100% - var(--cut)) 100%, calc(100% - var(--cut)) calc(100% + var(--w)), var(--cut) calc(100% + var(--w)), var(--cut) 100%, 0 calc(100% - var(--cut)));
        display: grid;
        grid-template-rows: auto minmax(0, 1fr);
        grid-template-columns: minmax(0, 1fr);
        background: ${c('canvas')};
      }
      :host([floor]) .ground {
        background: linear-gradient(${c('canvas')} 5%, ${c('field')} 86%);
      }
      .body {
        position: relative;
        min-height: 0;
        grid-row: 2;
      }
      .bar {
        position: absolute;
        inset: auto 0 0;
        height: ${u(shape.bar)};
      }
      :host([asleep]) .stage > * {
        visibility: hidden;
      }
      :host([asleep]) .stage {
        background: ${c('void')};
      }
      .wake {
        display: none;
      }
      :host([asleep]) .wake {
        display: block;
        visibility: visible;
        position: absolute;
        inset: 0;
      }
    `,
  ];

  /** Names the screen for someone using a screen reader, for example "Forward view". */
  @property() label = '';

  /** Lights the foot of the ground, for a vehicle or a cabin that stands on it. */
  @property({ type: Boolean, reflect: true }) floor = false;

  /** Turns the screen dark. A tap anywhere on it brings it back, as the cabin settings promise. */
  @property({ type: Boolean, reflect: true }) asleep = false;

  /** Lets the instruments on it sweep up from empty once, one group after another, over 600 ms. For a screen that has just come on. */
  @property({ type: Boolean, reflect: true }) enter = false;

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('enter') && this.enter) sweep(this);
  }

  private wake() {
    this.asleep = false;
    this.emit('wake', null);
  }

  protected override render() {
    return html`<div class="stage" part="stage" role="group" aria-label=${this.label || 'Display'}>
      <div class="frame"></div>
      <div class="ground" part="ground"><slot name="top"></slot><div class="body"><slot></slot></div></div>
      <div class="bar"><slot name="bar"></slot></div>
      ${this.asleep ? html`<button class="wake" aria-label="Wake ${this.label || 'this display'}" @click=${this.wake}></button>` : ''}
    </div>`;
  }
}

define('spx-display', SpxDisplay);

declare global {
  interface HTMLElementTagNameMap {
    'spx-display': SpxDisplay;
  }
}
