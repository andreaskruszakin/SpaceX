import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, SpxElement, type, u } from '../base.ts';
import { line } from '../tokens/index.ts';
import './icon.ts';

/**
 * One numbered instruction, with the checks or the command it needs underneath.
 *
 * @element spx-step
 * @slot - The instruction, one sentence.
 * @slot body - What goes with it: `spx-check` rows, a command button, a note.
 * @cssprop [--spx-step-number-size=18.5 display px] - Size of the number.
 */
export class SpxStep extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(${u(18)}, auto) minmax(0, 1fr);
        /* The number hangs in the panel's margin, so every sentence starts on the panel's own edge. */
        margin-inline: ${u(-23.6)} ${u(-24)};
        ${type('heading', 'bold', 1.625)}
      }
      :host(:not(:first-child)) {
        margin-block-start: ${u(17.2)};
      }
      .number {
        ${type('label', 'regular', 1)}
        font-size: max(var(--spx-step-number-size, ${u(18.5)}), var(--spx-type-floor, 11px));
        padding-inline-end: 0.5em;
        /* The number shares the sentence's baseline at any size. */
        align-self: baseline;
      }
      .text {
        align-self: baseline;
        overflow-wrap: anywhere;
        text-wrap: pretty;
      }
      .body {
        grid-column: 2;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        ${type('body')}
      }
      ::slotted([slot='body']:first-of-type) {
        margin-block-start: ${u(18.9)};
      }
      :host([done]) :is(.number, .text) {
        color: ${c('text-soft')};
      }
    `,
  ];

  /** The step's number as the crew says it on the radio, for example 2.3. */
  @property() number = '';

  /** Finished. The words step back so the next one leads. */
  @property({ type: Boolean, reflect: true }) done = false;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'group';
  }

  protected override updated() {
    this.nameIt(this.number && `Step ${this.number}${this.done ? ', done' : ''}`);
  }

  protected override render() {
    return html`<span class="number" aria-hidden="true">${this.number}</span><span class="text"><slot></slot></span>
      <div class="body"><slot name="body"></slot></div>`;
  }
}

define('spx-step', SpxStep);

/**
 * One value to verify: what it is, what it should be, what it is now, and a dot that fills when the two agree.
 *
 * @element spx-check
 */
export class SpxCheck extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1.78fr) minmax(0, 1fr) minmax(0, 1.165fr) ${u(24)};
        align-items: center;
        gap: ${u(12)};
        min-height: ${u(41.1)};
        padding: ${u(4)} ${u(4)} ${u(4)} ${u(6.8)};
        border-block: ${u(line.hair)} solid ${c('line-soft')};
        margin-block-end: ${u(-1)};
        --spx-icon-size: ${u(24)};
      }
      .label,
      .expected {
        ${type('label')}
        color: ${c('text-soft')};
        overflow-wrap: anywhere;
      }
      .label {
        ${caps}
      }
      .now {
        ${type('body', 'bold', 1.1)}
        font-size: max(${u(24)}, var(--spx-type-floor, 11px));
        margin-block-start: ${u(-1.8)};
        overflow-wrap: anywhere;
      }
      .unit {
        font-size: 0.72em;
      }
      /* The sentence above says what the value should be, so the name carries the row. */
      :host(:not([expected])) {
        min-height: ${u(43.9)};
        padding-inline-start: ${u(2.5)};
        border-width: ${u(line.control)};
        border-color: color-mix(in srgb, ${c('line')} 57%, transparent);
        margin-block-end: ${u(-2)};
        --spx-icon-size: ${u(26)};
      }
      :host(:not([expected])[met]) {
        --spx-icon-size: ${u(39)};
      }
      :host(:not([expected])) .expected {
        display: none;
      }
      :host(:not([expected])) .label {
        grid-column: 1 / 3;
        color: ${c('text')};
        font-weight: 700;
      }
      :host([compact]) {
        grid-template-columns: minmax(0, 1fr) auto ${u(24)};
        row-gap: ${u(2)};
        min-height: ${u(57)};
        padding-inline: ${u(2)};
      }
      :host([compact]) .label {
        align-self: end;
        grid-area: 1 / 1;
      }
      :host([compact]) .expected {
        align-self: start;
        grid-area: 2 / 1;
      }
      :host([compact]) .now {
        grid-area: 1 / 2 / 3 / 3;
        font-size: max(${u(20)}, var(--spx-type-floor, 11px));
        text-align: end;
      }
      :host([compact]) spx-icon {
        grid-area: 1 / 3 / 3 / 4;
      }
      spx-icon {
        margin: calc((${u(24)} - var(--spx-icon-size)) / 2);
        color: ${c('text-soft')};
      }
      :host([met]) spx-icon {
        color: ${c('text')};
      }
    `,
  ];

  /** What is being verified. */
  @property() label = '';

  /** What it should read. Leave it off when the sentence above says it. */
  @property({ reflect: true }) expected?: string;

  /** What it reads now. */
  @property() value = '';

  /** The unit, set small against the value. */
  @property() unit = '';

  /** Puts what it should read under the name, for a column too narrow to hold both beside the value. */
  @property({ type: Boolean, reflect: true }) compact = false;

  /** The value is where it should be. The dot fills. */
  @property({ type: Boolean, reflect: true }) met = false;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'group';
  }

  protected override updated() {
    this.nameIt(this.label);
  }

  protected override render() {
    return html`<span class="label" aria-hidden="true">${this.label}</span>
      <span class="expected">${this.expected ? html`<span class="sr">expected </span>${this.expected}` : nothing}</span>
      <span class="now"><span class="sr">now </span>${this.value}${this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}</span>
      <spx-icon name=${this.met ? 'met' : 'pending'} label=${this.met ? 'met' : 'not met'}></spx-icon>`;
  }
}

define('spx-check', SpxCheck);

const LEADS = { caution: 'Caution:', warning: 'Warning:', note: 'Note:' } as const;

/**
 * Something to know before acting, beside the step it belongs to. The first word carries the kind and the bar repeats it.
 *
 * @element spx-note
 * @slot - The sentence. Say what to do and why.
 */
export class SpxNote extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        --mark: ${c('caution')};
        display: block;
        padding: ${u(15.6)} ${u(34.8)} ${u(15.6)} ${u(30)};
        background: ${c('raised')};
        ${type('body', 'regular', 1.765)}
        font-size: max(${u(20.4)}, var(--spx-type-floor, 11px));
      }
      :host([kind='warning']) {
        --mark: ${c('warning')};
      }
      :host([kind='note']) {
        --mark: ${c('rate')};
      }
      p {
        margin: 0;
        padding-inline-start: ${u(12)};
        border-inline-start: ${u(7)} solid var(--mark);
        text-wrap: pretty;
        overflow-wrap: anywhere;
      }
      b {
        font-weight: 400;
        color: var(--mark);
      }
      :host([kind='warning']) b,
      :host([kind='note']) b {
        /* Red and blue are too close to the note's own ground to read, so the word stays white and the bar carries the color. */
        color: ${c('text')};
        font-weight: 700;
      }
    `,
  ];

  /** `caution` can damage something or spoil a result. `warning` can hurt someone. `note` helps. */
  @property({ reflect: true }) kind: keyof typeof LEADS = 'caution';

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'note';
  }

  protected override render() {
    return html`<p><b>${LEADS[this.kind]}</b> <slot></slot></p>`;
  }
}

define('spx-note', SpxNote);

declare global {
  interface HTMLElementTagNameMap {
    'spx-step': SpxStep;
    'spx-check': SpxCheck;
    'spx-note': SpxNote;
  }
}
