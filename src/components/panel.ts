import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, headline, QdElement, type Status, type, u } from '../base.ts';
import { line, space } from '../tokens/index.ts';
import './icon.ts';

/** The kinds a panel's heading can announce, with a glyph and a color for each. */
export const PANEL_KINDS = { interrupt: 'caution', preparation: 'rate', emergency: 'warning' } as const;
export type PanelKind = keyof typeof PANEL_KINDS;

/**
 * A lighter ground that holds rows, steps or notes that belong together.
 *
 * @element qd-panel
 * @slot - `qd-row`, `qd-step` or your own content.
 */
export class QdPanel extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: ${u(space.row)};
        padding: ${u(16)} ${u(space.inset)} ${u(40)};
        background: ${c('surface')};
      }
      :host([heading]) {
        padding-block-start: ${u(34)};
      }
      .head {
        display: flex;
        align-items: center;
        gap: ${u(space.tight)};
        padding-block-end: ${u(14)};
        margin-block-end: ${u(-12)};
        border-block-end: ${u(line.control)} solid ${c('line-strong')};
        --qd-icon-size: ${u(34)};
      }
      .heading {
        ${type('heading', 'bold', 1.15)}
        text-wrap: balance;
        overflow-wrap: anywhere;
        min-width: 0;
      }
    `,
  ];

  /** The title. Leave it off for a panel of plain steps. */
  @property({ reflect: true, useDefault: true }) heading = '';

  /** How deep the heading sits on your page, 1 to 6, for a screen reader. It changes nothing you see. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 3;

  /**
   * What the heading announces.
   * - `interrupt`: conditions that stop the automatic flight. Yellow.
   * - `preparation`: what the crew gets ready. Blue.
   * - `emergency`: what to do when it has gone wrong. Red.
   */
  @property({ reflect: true }) kind?: PanelKind;

  /** Overrides the color of `kind`. The interrupt conditions are yellow in a coast and red right before a burn. */
  @property({ reflect: true }) status?: Status;

  protected override render() {
    return html`${this.heading
        ? html`<div class="head">${this.kind ? html`<qd-icon name=${this.kind} status=${this.status ?? PANEL_KINDS[this.kind]}></qd-icon>` : nothing}${headline(this.heading, this.headingLevel)}</div>`
        : nothing}<slot></slot>`;
  }
}

define('qd-panel', QdPanel);

/**
 * A condition and its answer on one line, joined by a dotted leader so the eye crosses the gap without slipping a row.
 *
 * @element qd-row
 * @slot - Replaces `value`, for markup.
 */
export class QdRow extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: fit-content(62%) minmax(${u(40)}, 1fr) auto;
        align-items: baseline;
        gap: ${u(8)};
        ${type('body')}
      }
      .label {
        color: ${c('text-soft')};
        overflow-wrap: anywhere;
      }
      .leader {
        height: 0;
        border-block-end: ${u(2)} dotted ${c('line')};
      }
      .value {
        font-weight: 700;
        text-align: end;
        overflow-wrap: anywhere;
      }
    `,
  ];

  /** The condition, or when to do it. */
  @property() label = '';

  /** The answer: what the craft does, or what the crew does. */
  @property() value = '';

  protected override render() {
    return html`<span class="label">${this.label}</span><span class="leader" aria-hidden="true"></span><span class="value"><slot>${this.value}</slot></span>`;
  }
}

define('qd-row', QdRow);

declare global {
  interface HTMLElementTagNameMap {
    'qd-panel': QdPanel;
    'qd-row': QdRow;
  }
}
