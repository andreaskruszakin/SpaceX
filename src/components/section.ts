import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { arrives, c, caps, define, headline, SpxArrival, SpxElement, type, u } from '../base.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * A capital heading with a rule under it, and whatever belongs to it. The column beside the Forward View is made of these.
 *
 * @element spx-section
 * @slot - The content. An empty section stays, with its heading: "Alert activity" with nothing under it is good news.
 */
export class SpxSection extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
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

define('spx-section', SpxSection);

/**
 * A tray over the lower part of a screen, with its name in a raised tab. For a group of controls about one thing.
 *
 * @element spx-tray
 * @slot - The controls, side by side.
 */
export class SpxTray extends SpxArrival {
  static override styles = [
    ...SpxElement.styles,
    arrives(24, 'enter'),
    css`
      :host {
        display: grid;
        justify-items: center;
        width: fit-content;
        margin-inline: auto;
      }
      .tab {
        box-sizing: border-box;
        min-width: ${u(282)};
        height: ${u(36)};
        padding: ${u(9)} ${u(48)} 0;
        ${type('body', 'bold', 1.2)}
        ${caps}
        text-align: center;
        background: ${c('bar')};
        clip-path: polygon(${u(36)} 0, calc(100% - ${u(36)}) 0, 100% 100%, 0 100%);
      }
      .body {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: ${u(24)} ${u(22)};
        box-sizing: border-box;
        width: 100%;
        padding: ${u(17)} ${u(20)} ${u(19.5)};
        background: ${c('bar')};
      }
      :host([divided]) .body {
        gap: ${u(16)} 0;
        padding: ${u(16)} 0 ${u(12.2)};
      }
      :host([divided]) ::slotted(:not(:first-child)) {
        background: linear-gradient(transparent, color-mix(in srgb, ${c('line-soft')} 45%, transparent) 20% 80%, transparent) 0 0 / ${u(1)} 100% no-repeat;
      }
    `,
  ];

  /** The words in the raised tab. */
  @property() heading = '';

  /** Sets the controls edge to edge with a faint line between them. For levels, each a column of its own. */
  @property({ type: Boolean, reflect: true }) divided = false;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'group';
  }

  protected override updated() {
    this.nameIt(this.heading);
  }

  protected override render() {
    return html`<span class="tab" aria-hidden="true">${this.heading}</span><div class="body"><slot></slot></div>`;
  }
}

define('spx-tray', SpxTray);

/**
 * A setting shown on top of a picture, on a dark ground of its own so it reads over anything.
 *
 * @element spx-chip
 * @slot - The value.
 */
export class SpxChip extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        align-content: center;
        justify-items: center;
        gap: ${u(5)};
        box-sizing: border-box;
        min-width: ${u(178)};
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
      .label + span {
        margin-block-end: ${u(5)};
      }
    `,
  ];

  /** Names the setting. Leave it off when the value says it, such as "Local pitch mode". */
  @property() label = '';

  protected override render() {
    return html`${this.label ? html`<span class="label">${this.label}</span>` : ''}<span><slot></slot></span>`;
  }
}

define('spx-chip', SpxChip);

declare global {
  interface HTMLElementTagNameMap {
    'spx-section': SpxSection;
    'spx-tray': SpxTray;
    'spx-chip': SpxChip;
  }
}
