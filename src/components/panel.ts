import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, headline, SpxElement, type Status, type, u } from '../base.ts';
import { line, space } from '../tokens/index.ts';
import './icon.ts';

/** The kinds a panel's heading can announce, with a color for each. The glyph is the same for all of them, as on the displays. */
export const PANEL_KINDS = { interrupt: 'caution', preparation: 'rate', emergency: 'warning' } as const;
export type PanelKind = keyof typeof PANEL_KINDS;

/**
 * A lighter ground that holds rows, steps or notes that belong together.
 *
 * @element spx-panel
 * @slot - `spx-row`, `spx-step` or your own content.
 */
export class SpxPanel extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: ${u(space.row)};
        padding: ${u(14.5)} ${u(28)} ${u(21)} ${u(space.inset)};
        background: ${c('surface')};
      }
      :host([heading]) {
        padding-block: ${u(34)} ${u(40.2)};
      }
      .head {
        display: flex;
        align-items: center;
        gap: ${u(space.tight)};
        padding-block-end: ${u(10)};
        margin-block-end: ${u(-8.5)};
        border-block-end: ${u(line.control)} solid ${c('line-strong')};
        --spx-icon-size: ${u(36)};
      }
      .heading {
        ${type('heading', 'bold', 1.15)}
        padding-block-end: ${u(2)};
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
        ? html`<div class="head">${this.kind ? html`<spx-icon name="active" status=${this.status ?? PANEL_KINDS[this.kind]}></spx-icon>` : nothing}${headline(this.heading, this.headingLevel)}</div>`
        : nothing}<slot></slot>`;
  }
}

define('spx-panel', SpxPanel);

/**
 * A condition and its answer on one line, joined by a dotted leader so the eye crosses the gap without slipping a row.
 * An answer that doesn't fit takes the line below, still against the right edge.
 *
 * @element spx-row
 * @slot - Replaces `value`, for markup.
 */
export class SpxRow extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: ${u(1)} ${u(8)};
        ${type('body', 'regular', 1.17)}
        font-size: max(${u(20.5)}, var(--spx-type-floor, 11px));
      }
      .label {
        color: ${c('text-soft')};
        overflow-wrap: anywhere;
        min-width: 0;
      }
      .leader {
        flex: 1 1 ${u(40)};
        height: 0;
        border-block-end: ${u(2)} dotted color-mix(in srgb, ${c('line')} 60%, transparent);
      }
      .value {
        margin-inline-start: auto;
        min-width: 0;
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

define('spx-row', SpxRow);

declare global {
  interface HTMLElementTagNameMap {
    'spx-panel': SpxPanel;
    'spx-row': SpxRow;
  }
}
