import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, QdElement, QdPicker, type Status, statusTones, tellSet, type, u, wrapsControl } from '../base.ts';
import type { IconName } from '../icons/icons.ts';
import { line } from '../tokens/index.ts';
import './icon.ts';

/** The strip along the foot that the tray stands on. */
const BASE = 18;

/**
 * The second level of places: a strip along the frame's lower edge with a raised tray in the middle, its sides slanted.
 *
 * @element qd-dock
 * @slot - `qd-dock-item` elements, nine at most.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another item. Cancel it to keep the current one.
 */
export class QdDock extends QdPicker {
  static override styles = [
    ...QdPicker.styles,
    css`
      :host {
        display: flex;
        justify-content: center;
        width: 100%;
        background: linear-gradient(${c('bar')}, ${c('bar')}) 0 100% / 100% ${u(BASE)} no-repeat;
      }
      nav {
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

  protected readonly item = 'qd-dock-item';

  /** Names the set for a screen reader. */
  @property() label = 'Sections';

  protected override render() {
    return html`<nav aria-label=${this.label}><slot @slotchange=${this.sync}></slot></nav>`;
  }
}

define('qd-dock', QdDock);

/**
 * One place in a dock. Its glyph takes the color of the worst thing happening there.
 *
 * @element qd-dock-item
 */
export class QdDockItem extends QdElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...QdElement.styles,
    statusTones,
    css`
      :host {
        --qd-icon-size: ${u(40)};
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
      button::after {
        content: '';
        position: absolute;
        inset: auto ${u(4)} ${u(-line.frame)};
        height: ${u(line.active)};
        background: ${c('text')};
        transform: scaleX(0);
        transition: transform ${m('change')} ${m('ease')};
      }
      qd-icon {
        color: ${c('text')};
      }
      :host([status]:not([status='neutral'])) qd-icon {
        color: var(--tone-line);
      }
      :host([selected]) button {
        color: ${c('text')};
      }
      :host([selected]) button::after {
        transform: none;
      }
      button:active qd-icon {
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
    if (changed.has('value')) tellSet(this, 'qd-dock');
  }

  protected override render() {
    const said = this.status === 'neutral' || this.status === 'nominal' ? nothing : `${this.label}, ${this.status}`;
    return html`<button aria-label=${said} aria-current=${this.selected ? 'page' : 'false'}><qd-icon name=${this.icon}></qd-icon><span>${this.label}</span></button>`;
  }
}

define('qd-dock-item', QdDockItem);

declare global {
  interface HTMLElementTagNameMap {
    'qd-dock': QdDock;
    'qd-dock-item': QdDockItem;
  }
}
