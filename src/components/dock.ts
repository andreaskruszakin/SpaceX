import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, SpxElement, SpxPicker, type Status, statusTones, tellSet, type, u, wrapsControl } from '../base.ts';
import type { IconName } from '../icons/icons.ts';
import { line } from '../tokens/index.ts';
import './icon.ts';

/** The strip along the foot that the tray stands on. */
const BASE = 18;

/**
 * The second level of places: a strip along the frame's lower edge with a raised tray in the middle, its sides slanted.
 *
 * @element spx-dock
 * @slot - `spx-dock-item` elements, nine at most.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another item. Cancel it to keep the current one.
 */
export class SpxDock extends SpxPicker {
  static override styles = [
    ...SpxPicker.styles,
    css`
      :host {
        display: flex;
        justify-content: center;
        width: 100%;
        background: linear-gradient(${c('bar')}, ${c('bar')}) 0 100% / 100% ${u(BASE)} no-repeat;
        /* It is as wide as the screen and as high as its tray, so what stands beside the tray has to stay within reach. */
        pointer-events: none;
      }
      nav {
        pointer-events: auto;
        position: relative;
        display: flex;
        padding: 0 ${u(58)};
      }
      /* The shape is a layer of its own, so the bar under the current place can lie over the frame's line. */
      nav::before {
        content: '';
        position: absolute;
        inset: 0;
        background: ${c('bar')};
        clip-path: polygon(${u(84)} 0, calc(100% - ${u(84)}) 0, 100% calc(100% - ${u(BASE)}), 100% 100%, 0 100%, 0 calc(100% - ${u(BASE)}));
      }
    `,
  ];

  protected readonly item = 'spx-dock-item';

  /** Names the set for a screen reader. */
  @property() label = 'Sections';

  protected override render() {
    return html`<nav aria-label=${this.label}><slot @slotchange=${this.sync}></slot></nav>`;
  }
}

define('spx-dock', SpxDock);

/**
 * One place in a dock. Its glyph takes the color of the worst thing happening there.
 *
 * @element spx-dock-item
 */
export class SpxDockItem extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    statusTones,
    css`
      :host {
        --spx-icon-size: ${u(40)};
      }
      button {
        position: relative;
        display: grid;
        justify-items: center;
        align-content: start;
        gap: ${u(1.5)};
        min-width: ${u(102)};
        height: ${u(81)};
        padding: ${u(5)} ${u(6)} 0;
        ${type('body', 'regular', 1.2)}
        color: ${c('text-soft')};
        transition: color ${m('press')} linear;
      }
      /* Light that the bar throws up the tray. */
      button::before {
        content: '';
        position: absolute;
        inset: auto ${u(4)} 0;
        height: ${u(22)};
        background: linear-gradient(transparent, color-mix(in srgb, ${c('line')} 34%, transparent));
        opacity: 0;
        transition: opacity ${m('change')} linear;
      }
      :host([selected]) button::before {
        opacity: 1;
      }
      .marker {
        position: absolute;
        inset: auto ${u(4)} ${u(-line.frame)};
        height: ${u(line.active)};
        background: ${c('text')};
        transform: scaleX(0);
      }
      spx-icon {
        color: ${c('text')};
        transition: transform var(--travel) ${m('ease')};
      }
      :host([status]:not([status='neutral'])) spx-icon {
        color: var(--tone-line);
      }
      :host([selected]) button {
        color: ${c('text')};
      }
      :host([selected]) .marker {
        transform: none;
      }
      button:active spx-icon {
        transform: scale(0.94);
      }
      button:focus-visible {
        outline-offset: ${u(-4)};
      }
      @media (hover: hover) {
        button:hover {
          color: ${c('text')};
        }
      }
    `,
  ];

  /** What the dock's `value` becomes when this one is picked. */
  @property() value = '';

  /** The glyph. */
  @property() icon: IconName = 'overview';

  /** The word under the glyph. */
  @property() label = '';

  /** The worst state inside, so a problem shows before anyone opens the section. */
  @property({ reflect: true }) status: Status = 'neutral';

  /** Written by the dock. */
  @property({ type: Boolean, reflect: true }) selected = false;

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('value')) tellSet(this, 'spx-dock');
  }

  protected override render() {
    const said = this.status === 'neutral' || this.status === 'nominal' ? nothing : `${this.label}, ${this.status}`;
    return html`<button aria-label=${said} aria-current=${this.selected ? 'page' : 'false'}><spx-icon name=${this.icon}></spx-icon><span>${this.label}</span><span class="marker"></span></button>`;
  }
}

define('spx-dock-item', SpxDockItem);

declare global {
  interface HTMLElementTagNameMap {
    'spx-dock': SpxDock;
    'spx-dock-item': SpxDockItem;
  }
}
