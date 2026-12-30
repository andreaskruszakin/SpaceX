import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, focusRing, grippable, m, type PickItem, SpxElement, SpxPicker, tellSet, type, u } from '../base.ts';
import { line, shape } from '../tokens/index.ts';

/**
 * Pick one of a few, all of them in view. The one that is on turns white, so the setting reads from across the cabin.
 *
 * @element spx-options
 * @slot - `spx-option` elements, two to six.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another option. Cancel it to keep the current one.
 */
export class SpxOptions extends SpxPicker {
  static override styles = [
    ...SpxPicker.styles,
    css`
      :host {
        display: inline-grid;
        gap: ${u(7)};
        justify-items: center;
      }
      .label {
        ${type('label')}
        ${caps}
        color: ${c('text-soft')};
      }
      .set {
        display: grid;
        box-sizing: border-box;
        width: 100%;
        min-width: ${u(200)};
        padding: ${u(10)};
        border: ${u(line.control)} solid ${c('line')};
        border-radius: ${u(shape.control)};
        background: color-mix(in srgb, ${c('well')} 50%, transparent);
        /* The white of the picked option slides under the words of the others. */
        isolation: isolate;
      }
      :host([layout='row']) .set {
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        min-width: 0;
        padding: 0;
      }
    `,
  ];

  protected readonly item = 'spx-option';

  /** Names the choice. */
  @property() label = '';

  /** `list` stacks the options with a divider between them. `row` sets two or three side by side. */
  @property({ reflect: true }) layout: 'list' | 'row' = 'list';

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'radiogroup';
    this.addEventListener('keydown', this.onKey);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.onKey);
  }

  private onKey = (event: KeyboardEvent) => {
    const all = this.items;
    const at = all.indexOf(event.target as PickItem);
    if (at < 0) return;
    // Counted from where focus is, even when that option has just been switched off.
    const after = [...all.slice(at + 1), ...all.slice(0, at)];
    const before = after.toReversed();
    const way = { ArrowDown: after, ArrowRight: after, ArrowUp: before, ArrowLeft: before, Home: all, End: all.toReversed(), ' ': [all[at]!], Enter: [all[at]!] }[event.key];
    if (!way) return;
    event.preventDefault();
    const next = way.find((item) => !item.disabled);
    next?.focus();
    if (next) this.pick(next.value);
  };

  protected override sync = () => {
    const open = this.items.filter((item) => !item.disabled);
    const current = open.find((item) => item.value === this.value);
    this.mark();
    // One stop for Tab: the option that is on, or the first when none is.
    for (const item of this.items) item.tabIndex = item === (current ?? open[0]) ? 0 : -1;
  };

  protected override updated() {
    this.nameIt(this.label);
    this.sync();
  }

  protected override render() {
    return html`${this.label ? html`<span class="label" aria-hidden="true">${this.label}</span>` : nothing}
      <div class="set"><slot @slotchange=${this.sync}></slot></div>`;
  }
}

define('spx-options', SpxOptions);

/**
 * One choice in a `spx-options`.
 *
 * @element spx-option
 * @slot - The words.
 */
export class SpxOption extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: grid;
        grid-template-columns: ${u(14)} minmax(0, 1fr);
        align-items: center;
        gap: ${u(19)};
        min-height: ${u(71.6)};
        padding: ${u(4)} ${u(21)};
        ${type('label', 'bold')}
        ${caps}
        color: ${c('text')};
        cursor: pointer;
        ${grippable}
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        transition:
          background-color ${m('press')} linear,
          color ${m('press')} linear;
      }
      :host(:not(:first-child)) {
        background: linear-gradient(${c('line-soft')}, ${c('line-soft')}) 50% 0 / calc(100% - ${u(8)}) ${u(2)} no-repeat;
      }
      .mark {
        width: ${u(14)};
        height: ${u(2)};
        background: currentColor;
      }
      .marker {
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: ${u(4)};
        background: ${c('text')};
        visibility: hidden;
      }
      :host([selected]) .marker {
        visibility: visible;
      }
      :host([selected]) .mark {
        height: ${u(8)};
        width: ${u(8)};
        margin-inline-start: ${u(3)};
        border-radius: 50%;
      }
      @media (hover: hover) {
        :host(:hover:not([selected], [disabled])) {
          background: ${c('field')};
        }
      }
      :host(:active:not([selected], [disabled])) {
        background: ${c('raised')};
      }
      :host([selected]) {
        background: none;
        color: ${c('text-invert')};
      }
      :host([disabled]) {
        color: ${c('text-faint')};
        cursor: not-allowed;
      }
      :host(:focus-visible) {
        ${focusRing}
        z-index: 1;
      }
    `,
  ];

  /** What the group's `value` becomes when this one is picked. */
  @property() value = '';

  /** Written by the group. */
  @property({ type: Boolean, reflect: true }) selected = false;

  /** Can't be picked now. The arrow keys pass over it. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'radio';
  }

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('value') || changed.has('disabled')) tellSet(this, 'spx-options');
    this.ariaChecked = String(this.selected);
    this.ariaDisabled = String(this.disabled);
  }

  protected override render() {
    return html`<span class="marker"></span><span class="mark" aria-hidden="true"></span><span><slot></slot></span>`;
  }
}

define('spx-option', SpxOption);

declare global {
  interface HTMLElementTagNameMap {
    'spx-options': SpxOptions;
    'spx-option': SpxOption;
  }
}
