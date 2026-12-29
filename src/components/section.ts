import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, headline, QdElement, type, u } from '../base.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * A capital heading with a rule under it, and whatever belongs to it. The column beside the Forward View is made of these.
 *
 * @element qd-section
 * @slot - The content. An empty section stays, with its heading: "Alert activity" with nothing under it is good news.
 */
export class QdSection extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: ${u(12)};
      }
      .heading {
        padding-block-end: ${u(7)};
        border-block-end: ${u(line.hair)} solid ${c('line')};
        ${type('body', 'regular', 1.1)}
        ${caps}
        color: ${c('text-soft')};
        overflow-wrap: anywhere;
      }
    `,
  ];

  /** Names the section. */
  @property() heading = '';

  /** How deep the heading sits on your page, 1 to 6, for a screen reader. It changes nothing you see. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 3;

  protected override render() {
    return html`${headline(this.heading, this.headingLevel)}<slot></slot>`;
  }
}

define('qd-section', QdSection);

/**
 * A tray over the lower part of a screen, with its name in a raised tab. For a group of controls about one thing.
 *
 * @element qd-tray
 * @slot - The controls, side by side.
 */
export class QdTray extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: grid;
        justify-items: center;
        width: fit-content;
        margin-inline: auto;
      }
      .tab {
        box-sizing: border-box;
        min-width: ${u(300)};
        height: ${u(36)};
        padding: ${u(9)} ${u(64)} 0;
        ${type('label', 'bold', 1.2)}
        ${caps}
        text-align: center;
        background: ${c('bar')};
        clip-path: polygon(${u(38)} 0, calc(100% - ${u(38)}) 0, 100% 100%, 0 100%);
      }
      .body {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: ${u(24)} ${u(20)};
        box-sizing: border-box;
        width: 100%;
        padding: ${u(12)} ${u(24)} ${u(18)};
        background: ${c('bar')};
      }
      :host([roomy]) .body {
        gap: ${u(24)} ${u(56)};
        padding-inline: ${u(40)};
      }
    `,
  ];

  /** The words in the raised tab. */
  @property() heading = '';

  /** More air between the controls. For levels, which are read before they are pressed. */
  @property({ type: Boolean, reflect: true }) roomy = false;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'group';
  }

  protected override updated() {
    this.ariaLabel = this.heading;
  }

  protected override render() {
    return html`<span class="tab" aria-hidden="true">${this.heading}</span><div class="body"><slot></slot></div>`;
  }
}

define('qd-tray', QdTray);

/**
 * A setting shown on top of a picture, on a dark ground of its own so it reads over anything.
 *
 * @element qd-chip
 * @slot - The value.
 */
export class QdChip extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: inline-grid;
        align-content: center;
        justify-items: center;
        gap: ${u(5)};
        box-sizing: border-box;
        min-width: ${u(174)};
        min-height: ${u(40)};
        padding: ${u(7)} ${u(16)};
        border-radius: ${u(shape.control)};
        background: ${c('well')};
        ${type('label', 'bold', 1.1)}
      }
      .label {
        ${type('fine', 'regular', 1)}
        ${caps}
        color: ${c('text-soft')};
      }
    `,
  ];

  /** Names the setting. Leave it off when the value says it, such as "Local pitch mode". */
  @property() label = '';

  protected override render() {
    return html`${this.label ? html`<span class="label">${this.label}</span>` : ''}<span><slot></slot></span>`;
  }
}

define('qd-chip', QdChip);

declare global {
  interface HTMLElementTagNameMap {
    'qd-section': QdSection;
    'qd-tray': QdTray;
    'qd-chip': QdChip;
  }
}
