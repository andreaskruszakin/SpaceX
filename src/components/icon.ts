import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { c, define, SpxElement, type Status, u } from '../base.ts';
import { type IconName, icons } from '../icons/icons.ts';

/**
 * One glyph from the set, in the color of the text around it.
 *
 * @element spx-icon
 * @cssprop [--spx-icon-size=32 display px] - Width and height.
 */
export class SpxIcon extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-block;
        flex: none;
        width: var(--spx-icon-size, ${u(32)});
        height: var(--spx-icon-size, ${u(32)});
        vertical-align: middle;
      }
      :host([status='rate']) {
        color: ${c('rate')};
      }
      :host([status='nominal']) {
        color: ${c('nominal')};
      }
      :host([status='caution']) {
        color: ${c('caution')};
      }
      :host([status='degraded']) {
        color: ${c('degraded')};
      }
      :host([status='warning']) {
        color: ${c('warning')};
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
  ];

  /** The glyph to draw. */
  @property() name: IconName = 'orbit';

  /** Read out to someone who can't see it. Leave it off when a word beside the glyph already says it. */
  @property() label = '';

  /** Tints the glyph by state. A tint is never the only sign: put a word beside it. */
  @property({ reflect: true }) status?: Status;

  protected override render() {
    const name = this.label;
    return html`<svg viewBox="0 0 32 32" role=${name ? 'img' : 'presentation'} aria-label=${name || nothing} aria-hidden=${name ? 'false' : 'true'}>${unsafeSVG(icons[this.name] ?? '')}</svg>`;
  }
}

define('spx-icon', SpxIcon);

declare global {
  interface HTMLElementTagNameMap {
    'spx-icon': SpxIcon;
  }
}
