import { css, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, QdElement, tellSet, u, wrapsControl } from '../base.ts';
import type { IconName } from '../icons/icons.ts';
import { line } from '../tokens/index.ts';
import './icon.ts';

/**
 * One place in the bar: a glyph, with a white line under the one you are on.
 *
 * @element qd-tab
 */
export class QdTab extends QdElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: block;
        width: ${u(79)};
        height: 100%;
        --qd-icon-size: ${u(44)};
      }
      button {
        position: relative;
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
        color: ${c('text-soft')};
        transition: color ${m('press')} linear;
      }
      button::after {
        content: '';
        position: absolute;
        inset: auto 0 ${u(10)};
        height: ${u(line.active)};
        background: ${c('text')};
        transform: scaleX(0);
        transition: transform ${m('change')} ${m('ease')};
      }
      :host([selected]) button {
        color: ${c('text')};
      }
      :host([selected]) button::after {
        transform: none;
      }
      @media (hover: hover) {
        button:hover {
          color: ${c('text')};
        }
      }
      button:active qd-icon {
        transform: scale(0.94);
      }
      button:focus-visible {
        outline-offset: ${u(-6)};
      }
      qd-icon {
        margin-block-end: ${u(6)};
        transition: transform ${m('press')} ${m('ease')};
      }
    `,
  ];

  /** What the bar's `value` becomes when this one is picked. */
  @property() value = '';

  /** The glyph. */
  @property() icon: IconName = 'orbit';

  /** The name of the place. It isn't drawn, so a screen reader is the one that needs it. */
  @property() label = '';

  /** Written by the bar. */
  @property({ type: Boolean, reflect: true }) selected = false;

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('value')) tellSet(this, 'qd-bar');
  }

  protected override render() {
    return html`<button aria-label=${this.label} title=${this.label} aria-current=${this.selected ? 'page' : 'false'}><qd-icon name=${this.icon}></qd-icon></button>`;
  }
}

define('qd-tab', QdTab);

declare global {
  interface HTMLElementTagNameMap {
    'qd-tab': QdTab;
  }
}
