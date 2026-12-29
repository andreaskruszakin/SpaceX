import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, m, QdElement, type, u } from '../base.ts';
import { line } from '../tokens/index.ts';
import './icon.ts';

/**
 * One numbered instruction, with the checks or the command it needs underneath.
 *
 * @element qd-step
 * @slot - The instruction, one sentence.
 * @slot body - What goes with it: `qd-check` rows, a command button, a note.
 */
export class QdStep extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(${u(18)}, auto) minmax(0, 1fr);
        /* The number hangs in the panel's margin, so every sentence starts on the panel's own edge. */
        margin-inline: ${u(-18)} ${u(-28)};
        ${type('heading', 'bold', 1.5)}
      }
      :host(:not(:first-child)) {
        margin-block-start: ${u(16)};
      }
      .number {
        ${type('label', 'regular', 1)}
        padding-inline-end: ${u(9)};
        color: ${c('text-soft')};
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
        ${type('body')}
      }
      ::slotted([slot='body']:first-of-type) {
        margin-block-start: ${u(16)};
      }
      :host([done]) .text {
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

define('qd-step', QdStep);

/**
 * One value to verify: what it is, what it should be, what it is now, and a dot that fills when the two agree.
 *
 * @element qd-check
 */
export class QdCheck extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1.73fr) minmax(0, 1fr) minmax(0, 1.18fr) ${u(24)};
        align-items: center;
        gap: ${u(12)};
        min-height: ${u(44)};
        padding: ${u(4)} 0 ${u(4)} ${u(8)};
        border-block: ${u(line.hair)} solid ${c('line-soft')};
        margin-block-end: ${u(-1)};
        --qd-icon-size: ${u(24)};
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
        font-size: max(${u(22)}, var(--qd-type-floor, 11px));
        overflow-wrap: anywhere;
      }
      .unit {
        font-size: 0.72em;
      }
      qd-icon {
        color: ${c('text-soft')};
        transition: color ${m('change')} linear;
      }
      :host([met]) qd-icon {
        color: ${c('text')};
      }
    `,
  ];

  /** What is being verified. */
  @property() label = '';

  /** What it should read. Leave it off when the sentence above says it. */
  @property() expected = '';

  /** What it reads now. */
  @property() value = '';

  /** The unit, set small against the value. */
  @property() unit = '';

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
      <qd-icon name=${this.met ? 'met' : 'pending'} label=${this.met ? 'met' : 'not met'}></qd-icon>`;
  }
}

define('qd-check', QdCheck);

const LEADS = { caution: 'Caution:', warning: 'Warning:', note: 'Note:' } as const;

/**
 * Something to know before acting, beside the step it belongs to. The first word carries the kind and the bar repeats it.
 *
 * @element qd-note
 * @slot - The sentence. Say what to do and why.
 */
export class QdNote extends QdElement {
  static override styles = [
    ...QdElement.styles,
    css`
      :host {
        --mark: ${c('caution')};
        display: block;
        padding: ${u(16)} ${u(28)};
        background: ${c('raised')};
        ${type('body', 'regular', 1.8)}
      }
      :host([kind='warning']) {
        --mark: ${c('warning')};
      }
      :host([kind='note']) {
        --mark: ${c('rate')};
      }
      p {
        margin: 0;
        padding-inline-start: ${u(18)};
        border-inline-start: ${u(4)} solid var(--mark);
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

define('qd-note', QdNote);

declare global {
  interface HTMLElementTagNameMap {
    'qd-step': QdStep;
    'qd-check': QdCheck;
    'qd-note': QdNote;
  }
}
