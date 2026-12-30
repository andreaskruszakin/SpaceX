import { css, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, SpxElement, tellSet, u, wrapsControl } from '../base.ts';
import type { IconName } from '../icons/icons.ts';
import { line } from '../tokens/index.ts';
import './icon.ts';

/**
 * One place in the bar: a glyph, with a white line under the one you are on.
 *
 * @element spx-tab
 */
export class SpxTab extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: block;
        width: ${u(82)};
        height: 100%;
        --spx-icon-size: ${u(55)};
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
        inset: auto 0 0;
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
      button:active spx-icon {
        transform: scale(0.94);
      }
      button:focus-visible {
        outline-offset: ${u(-6)};
      }
      spx-icon {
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
    if (changed.has('value')) tellSet(this, 'spx-bar');
  }

  protected override render() {
    return html`<button aria-label=${this.label} title=${this.label} aria-current=${this.selected ? 'page' : 'false'}><spx-icon name=${this.icon}></spx-icon></button>`;
  }
}

define('spx-tab', SpxTab);

declare global {
  interface HTMLElementTagNameMap {
    'spx-tab': SpxTab;
  }
}
