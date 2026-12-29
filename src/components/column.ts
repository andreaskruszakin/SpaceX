import { css, html } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { c, define, QdElement, type, u } from '../base.ts';

/**
 * A column of panels with its title on top. The title stays while the panels scroll, and a thick thumb shows how much is
 * below, because nobody scrolls to check when they are strapped in.
 *
 * @element qd-column
 * @slot nav - Back and forward, as `qd-button` elements with only a glyph.
 * @slot status - A `qd-status`.
 * @slot - `qd-panel` elements.
 */
export class QdColumn extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        position: relative;
        display: grid;
        grid-template-rows: auto minmax(0, 1fr);
        grid-template-columns: minmax(0, 1fr);
        height: 100%;
        min-height: 0;
      }
      header {
        display: flex;
        align-items: center;
        gap: ${u(14)};
        min-height: ${u(130)};
        padding: 0 ${u(24)} ${u(12)} ${u(20)};
      }
      .nav {
        display: flex;
        gap: ${u(9)};
        --qd-icon-size: ${u(36)};
      }
      h2 {
        flex: 1;
        min-width: 0;
        margin: 0;
        ${type('title', 'regular', 1.1)}
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        overflow-wrap: anywhere;
      }
      .scroll {
        overflow: hidden auto;
        overscroll-behavior: contain;
        scrollbar-width: none;
        padding-inline: ${u(20)} ${u(15)};
      }
      .scroll:focus-visible {
        outline: ${u(3)} solid ${c('rate')};
        outline-offset: ${u(-3)};
      }
      .stack {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: ${u(18)};
        padding-block-end: ${u(18)};
      }
      .thumb {
        position: absolute;
        top: ${u(130)};
        right: ${u(4)};
        width: ${u(10)};
        background: ${c('line')};
        pointer-events: none;
      }
    `,
  ];

  /** The name of what the column shows. Two lines at most, then it is cut. */
  @property() heading = '';

  @query('.scroll') private box!: HTMLElement;
  @state() private thumb = { size: 1, at: 0 };
  private sizes?: ResizeObserver;

  protected override firstUpdated() {
    this.sizes = new ResizeObserver(this.measure);
    this.sizes.observe(this.box);
    this.sizes.observe(this.box.firstElementChild!);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes?.disconnect();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.firstUpdated();
  }

  private measure = () => {
    const { clientHeight, scrollHeight, scrollTop } = this.box;
    this.thumb = { size: scrollHeight ? clientHeight / scrollHeight : 1, at: scrollHeight ? scrollTop / scrollHeight : 0 };
  };

  protected override render() {
    const { size, at } = this.thumb;
    const more = size < 0.998;
    return html`<header><div class="nav"><slot name="nav"></slot></div><h2>${this.heading}</h2><slot name="status"></slot></header>
      <div class="scroll" role="region" aria-label=${this.heading} tabindex=${more ? 0 : -1} @scroll=${this.measure}><div class="stack"><slot></slot></div></div>
      ${more ? html`<div class="thumb" style="height:calc((100% - ${u(130)}) * ${size});transform:translateY(${(at / size) * 100}%)"></div>` : ''}`;
  }
}

define('qd-column', QdColumn);

declare global {
  interface HTMLElementTagNameMap {
    'qd-column': QdColumn;
  }
}
