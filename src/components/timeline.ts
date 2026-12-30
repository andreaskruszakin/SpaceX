import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, m, SpxElement, SpxPicker, tellSet, type, u, wrapsControl } from '../base.ts';
import { Glide } from '../glide.ts';
import { clock } from '../flight/format.ts';
import type { IconName } from '../icons/icons.ts';
import { line, shape } from '../tokens/index.ts';
import './icon.ts';

/**
 * The flight from top to bottom: what has happened, what is happening, what comes next. Folded it is a rail beside the
 * screen, open it shows the times.
 *
 * @element spx-timeline
 * @slot - `spx-phase-group` elements, or `spx-phase` elements when there is one group.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another phase. Cancel it to keep the current one.
 */
export class SpxTimeline extends SpxPicker {
  static override styles = [
    ...SpxPicker.styles,
    css`
      :host {
        display: block;
        box-sizing: border-box;
        width: ${u(shape.rail)};
        height: 100%;
        overflow: hidden auto;
        padding: ${u(13)} ${u(10)};
        border-inline-end: ${u(line.control)} solid ${c('line-soft')};
        background: ${c('bar')};
        scrollbar-width: none;
        --spx-phase-open: 0;
      }
      :host([expanded]) {
        width: ${u(360)};
        padding-inline: ${u(12)};
      }
      nav {
        display: grid;
        gap: ${u(15)};
      }
    `,
  ];

  protected readonly item = 'spx-phase';

  /** Shows full names, progress and time left. Folded, each phase is a glyph and two lines. */
  @property({ type: Boolean, reflect: true }) expanded = false;

  /** Names the timeline for a screen reader. */
  @property() label = 'Timeline';

  protected override sync = () => {
    for (const item of this.querySelectorAll<SpxPhase>('spx-phase')) item.expanded = this.expanded;
    this.mark();
    for (const group of this.querySelectorAll<SpxPhaseGroup>('spx-phase-group')) group.expanded = this.expanded;
    void this.reveal();
  };

  private shown = '';

  /** A long flight has more phases than fit. The current one is brought to the middle once, and scrolling away after that is left alone. */
  private async reveal() {
    const phase = [...this.querySelectorAll<SpxPhase>('spx-phase')].find((item) => item.selected);
    if (!phase || this.shown === this.value) return;
    this.shown = this.value;
    await phase.updateComplete;
    const [box, own] = [phase.getBoundingClientRect(), this.getBoundingClientRect()];
    if (box.top < own.top || box.bottom > own.bottom) this.scrollTop += box.top + box.height / 2 - own.top - own.height / 2;
  }

  protected override render() {
    return html`<nav aria-label=${this.label}><slot @slotchange=${this.sync}></slot></nav>`;
  }
}

define('spx-timeline', SpxTimeline);

/**
 * A named run of phases.
 *
 * @element spx-phase-group
 * @slot - `spx-phase` elements.
 */
export class SpxPhaseGroup extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: ${u(3)};
      }
      .label {
        ${type('label', 'regular', 1.2)}
        color: ${c('text-soft')};
        padding-inline-start: ${u(2)};
        margin-block-end: ${u(9.3)};
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      :host([expanded]) .label {
        padding-inline-start: ${u(1)};
      }
    `,
  ];

  /** Names the run. A folded rail cuts it short. */
  @property() label = '';

  /** Written by the timeline. */
  @property({ type: Boolean, reflect: true }) expanded = false;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'group';
  }

  protected override updated() {
    this.nameIt(this.label);
  }

  protected override render() {
    return html`<span class="label" title=${this.label} aria-hidden="true">${this.label}</span><slot></slot>`;
  }
}

define('spx-phase-group', SpxPhaseGroup);

/** What a phase can be doing, with the glyph and the word for each. */
export const PHASE_STATES = { done: 'met', running: 'active', pending: 'pending', manual: 'manual' } as const satisfies Record<string, IconName>;
export type PhaseState = keyof typeof PHASE_STATES;

/**
 * One phase of the flight, or one procedure that belongs to it.
 *
 * @element spx-phase
 */
export class SpxPhase extends SpxElement {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: block;
        --spx-icon-size: ${u(24)};
      }
      button {
        position: relative;
        display: grid;
        justify-items: center;
        align-content: center;
        gap: 0;
        width: 100%;
        height: ${u(92)};
        padding: 0 0 ${u(11.3)};
        border: ${u(line.control)} solid transparent;
        border-radius: ${u(shape.control)};
        text-align: center;
        transition: background-color ${m('press')} linear;
      }
      /* The frame of the phase you are on. The button's own border keeps the room for it. */
      .marker {
        position: absolute;
        inset: 0;
        border: ${u(line.control)} solid color-mix(in srgb, ${c('line')} 66%, ${c('bar')});
        border-radius: ${u(shape.control)};
        visibility: hidden;
        pointer-events: none;
      }
      .name {
        ${type('label', 'bold', 1.14)}
        margin-block-start: ${u(-1)};
        /* A little wider than the frame's inside: "Intervention" has to fit, and "Deorbit Burn" has to break, as in discovery10. */
        width: calc(100% + ${u(5)});
        min-height: ${u(22.4)};
        margin-inline: ${u(-2.5)};
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        overflow-wrap: break-word;
      }
      .track {
        position: absolute;
        inset: auto ${u(4)} ${u(8.5)};
        height: ${u(line.active)};
        background: ${c('line-soft')};
        overflow: hidden;
      }
      .fill {
        height: 100%;
        background: ${c('rate')};
        transform-origin: 0 50%;
      }
      .left {
        display: none;
      }
      :host([selected]) .marker {
        visibility: visible;
      }
      :host([selected]:not([expanded])) button {
        padding-block-end: ${u(15.3)};
      }
      :host([selected]:not([expanded])) .track {
        inset-block-end: ${u(10.4)};
      }
      /* Each glyph has its own size on the rail and all of them share one center. */
      :host([state='done']) {
        --spx-icon-size: ${u(29)};
      }
      :host([state='running']) {
        --spx-icon-size: ${u(19)};
      }
      :host([state='pending']) {
        --spx-icon-size: ${u(22)};
      }
      :host([state='manual']) {
        --spx-icon-size: ${u(30)};
      }
      spx-icon {
        margin: calc((${u(24)} - var(--spx-icon-size)) / 2);
      }
      :host([state='pending']) spx-icon,
      :host([state='manual']) spx-icon {
        color: ${c('text-soft')};
      }
      :host([state='pending']:not([selected])) .name,
      :host([state='manual']:not([selected])) .name {
        color: ${c('text')};
      }
      @media (hover: hover) {
        button:hover {
          background: ${c('surface')};
        }
      }
      button:active {
        background: ${c('field')};
      }
      button:focus-visible {
        outline-offset: ${u(-3)};
      }
      :host([expanded]) button {
        grid-template-columns: minmax(0, 1fr) ${u(83)};
        justify-items: start;
        align-items: center;
        gap: ${u(1.5)} 0;
        height: auto;
        min-height: ${u(92)};
        padding: ${u(8)} ${u(8)} ${u(8)} ${u(11)};
        align-content: center;
        text-align: start;
      }
      /* A phase without a clock sits where its glyph was on the rail, a little above the middle. */
      :host([expanded]) button:not(:has(.track)) {
        padding-block-end: ${u(13.6)};
      }
      :host([expanded]) .name {
        ${type('body', 'bold', 1.15)}
        width: auto;
        max-width: 100%;
        margin: 0;
        grid-area: 1 / 1;
      }
      :host([expanded]) spx-icon {
        grid-area: 1 / 2;
        justify-self: end;
      }
      :host([expanded]) .track {
        position: static;
        width: 100%;
        grid-area: 2 / 1;
      }
      :host([expanded]) .left {
        display: block;
        grid-area: 2 / 2;
        margin-inline-start: ${u(7.5)};
        ${type('label')}
        color: ${c('text-soft')};
      }
    `,
  ];

  /** The name of the phase. */
  @property() label = '';

  /** What the timeline's `value` becomes when this one is picked. */
  @property() value = '';

  /** `done`, `running`, `pending`, or `manual` for a procedure the crew runs by hand. */
  @property({ reflect: true }) state: PhaseState = 'pending';

  /** How far through it is, 0 to 1. Leave it off for something without a clock. */
  @property({ type: Number }) progress?: number;

  /** Seconds left, or the length of a phase that hasn't started. */
  @property({ type: Number }) seconds?: number;

  /** Written by the timeline. */
  @property({ type: Boolean, reflect: true }) selected = false;

  /** Written by the timeline. */
  @property({ type: Boolean, reflect: true }) expanded = false;

  private readonly glide = new Glide(this, { share: 0 });

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('value')) tellSet(this, 'spx-timeline');
  }

  protected override render() {
    const { share } = this.glide.to({ share: Math.min(1, Math.max(0, this.progress ?? 0)) });
    return html`<button aria-current=${this.selected ? 'step' : 'false'} title=${this.expanded ? nothing : this.label}>
      <spx-icon name=${PHASE_STATES[this.state]}></spx-icon>
      <span class="name">${this.label}</span><span class="sr">, ${this.state === 'manual' ? 'crew action' : this.state}</span>
      ${this.progress === undefined ? nothing : html`<span class="track" aria-hidden="true"><span class="fill" style="display:block;transform:scaleX(${share})"></span></span>`}
      ${this.seconds === undefined ? nothing : html`<span class="left">${clock(this.seconds, true)}</span>`}
    </button><span class="marker"></span>`;
  }
}

define('spx-phase', SpxPhase);

declare global {
  interface HTMLElementTagNameMap {
    'spx-timeline': SpxTimeline;
    'spx-phase-group': SpxPhaseGroup;
    'spx-phase': SpxPhase;
  }
}
