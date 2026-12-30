import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { c, clamp, define, headline, SpxElement, type, u } from '../base.ts';
import { space } from '../tokens/index.ts';
import './scroll.ts';

/**
 * A column of panels with its title on top. The title stays while the panels scroll, and a thick thumb shows how much is
 * below, because nobody scrolls to check when they are strapped in.
 *
 * @element spx-column
 * @slot nav - Back and forward, as `spx-button` elements with only a glyph.
 * @slot status - A `spx-status`.
 * @slot - `spx-panel` elements.
 */
export class SpxColumn extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: grid;
        grid-template-rows: auto minmax(0, 1fr);
        grid-template-columns: minmax(0, 1fr);
        height: 100%;
        min-height: 0;
      }
      .head {
        display: flex;
        align-items: center;
        gap: ${u(14)};
        min-height: ${u(135)};
        padding: 0 ${u(16)} ${u(16)} ${u(25)};
      }
      .nav {
        display: flex;
        gap: ${u(12)};
        }
      slot[name='nav']::slotted(spx-button) {
        --spx-icon-size: ${u(36)};
      }
      .heading {
        flex: 1;
        min-width: 0;
        ${type('title', 'regular', 1.1)}
        padding-block-end: ${u(4)};
        ${clamp(2)}
      }
      .stack {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: ${u(space.panel)};
        padding: 0 ${u(12)} ${u(space.panel)} ${u(20)};
      }
    `,
  ];

  /** The name of what the column shows. Two lines at most, then it is cut. */
  @property() heading = '';

  /** How deep the heading sits on your page, 1 to 6, for a screen reader. It changes nothing you see. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 2;

  protected override render() {
    return html`<div class="head"><div class="nav"><slot name="nav"></slot></div>${headline(this.heading, this.headingLevel)}<slot name="status"></slot></div>
      <spx-scroll label=${this.heading}><div class="stack"><slot></slot></div></spx-scroll>`;
  }
}

define('spx-column', SpxColumn);

declare global {
  interface HTMLElementTagNameMap {
    'spx-column': SpxColumn;
  }
}
