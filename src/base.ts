import { css, type CSSResult, html, LitElement, nothing, type PropertyValues, unsafeCSS } from 'lit';
import { color, font, line, motion, shape, size } from './tokens/index.ts';
import { property } from 'lit/decorators.js';
import { stands, time } from './glide.ts';
import type { Token } from './tokens/types.ts';

/**
 * Every length on a display is a number of display px times `--spx-u`. A page sets it once: 1px for a glove at arm's
 * length, 0.75px for a desk. `spx-display` sets it to its own width over 1920, so a whole screen scales like a picture.
 * Registering it as a length makes that division happen on the display itself and not again inside every container.
 */
if (typeof CSS !== 'undefined' && 'registerProperty' in CSS) {
  try {
    CSS.registerProperty({ name: '--spx-u', syntax: '<length>', inherits: true, initialValue: '1px' });
  } catch {
    // Already registered, by another copy of this module on the page.
  }
}

/** A length in display px: `u(size.body)` or `u(57)`. */
export const u = (n: number | Token): CSSResult => unsafeCSS(`calc(${typeof n === 'number' ? n : n.value} * var(--spx-u, 1px))`);

/** A color as its CSS variable, with the token's own value behind it for a page that never loaded spacex.css. */
export const c = (name: keyof typeof color): CSSResult => unsafeCSS(`var(--spx-color-${name}, ${color[name].value})`);

/** A duration or curve as its CSS variable. */
export const m = (name: keyof typeof motion): CSSResult => unsafeCSS(`var(--spx-motion-${name}, ${motion[name].value})`);

/** Text never goes under 11px on a page. Inside `spx-display` it scales with the picture instead, so the floor drops to 0. */
export const type = (s: keyof typeof size, weight: 'light' | 'regular' | 'bold' = 'regular', leading = 1.2): CSSResult =>
  unsafeCSS(`font: ${font[weight].value} max(calc(${size[s].value} * var(--spx-u, 1px)), var(--spx-type-floor, 11px)) / ${leading} var(--spx-font-family, ${font.family.value}); font-variant-numeric: lining-nums tabular-nums;`);

/** Capital labels, the way the displays set them: Lato, wide enough to read at a glance. */
export const caps = css`
  text-transform: uppercase;
  letter-spacing: 0.02em;
`;

export const focusRing = css`
  outline: ${u(3)} solid ${c('rate')};
  outline-offset: ${u(3)};
`;

/** For anything pressed, held or dragged. Without it Safari reads two quick presses as a double click, selects a word and drags the text. */
export const grippable = css`
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
`;

/** Words that have a box to stay in: a long word breaks, and what is over `lines` ends in an ellipsis. */
export const clamp = (lines: number) => css`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: ${lines};
  overflow: hidden;
  overflow-wrap: anywhere;
`;

/** A real heading for a screen reader, at the level its page needs. Nothing at all without words, so no page has an empty one. */
export const headline = (words: string, level: number) => (words ? html`<div class="heading" role="heading" aria-level=${level}>${words}</div>` : nothing);

const shared = css`
  :host {
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    /* A display is a scaled picture. Hinted glyph widths would open gaps between letters at small sizes. */
    text-rendering: geometricPrecision;
  }
  :host([hidden]) {
    display: none !important;
  }
  *,
  *::before,
  *::after {
    box-sizing: inherit;
  }
  button {
    all: unset;
    box-sizing: border-box;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    ${grippable}
    /* How long a pressed thing takes. It is down at once and comes back up slower than it went. */
    --travel: ${m('change')};
  }
  button:active {
    --travel: ${m('press')};
  }
  button:focus-visible {
    ${focusRing}
  }
  button:disabled {
    cursor: not-allowed;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    :host,
    *,
    *::before,
    *::after {
      transition: none !important;
      animation: none !important;
    }
  }
`;

/** How a `SpxArrival` comes up into its place, and goes quicker than it came. A browser that can't animate `display` takes it away at once. */
export const arrives = (from: number, duration: 'arrive' | 'enter') => css`
  :host {
    transition:
      opacity ${m(duration)} ${m('ease')},
      transform ${m(duration)} ${m('ease')};
  }
  /* Only what leaves holds on to its display. On the way in it would hold on to inline, which is what a tag is until its code is here. */
  :host([hidden]) {
    opacity: 0;
    transform: translateY(${u(from)});
    pointer-events: none;
    transition:
      opacity ${m('leave')} ${m('ease')},
      transform ${m('leave')} ${m('ease')},
      display ${m('leave')} allow-discrete;
  }
  @starting-style {
    :host(:state(comes)) {
      opacity: 0;
      transform: translateY(${u(from)});
    }
  }
`;

/** For an element that wraps one control: `element.focus()` goes to that control. */
export const wrapsControl: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

/** One untouched element of each class, to read the defaults from. */
const untouched = new Map<unknown, Record<PropertyKey, unknown>>();
const defaults = (element: object) => {
  const Class = element.constructor as new () => object;
  if (!untouched.has(Class)) untouched.set(Class, new Class() as Record<PropertyKey, unknown>);
  return untouched.get(Class)!;
};

export class SpxElement extends LitElement {
  static override styles: CSSResult[] = [shared];

  private named = '';

  /** Names the element for a screen reader. Without words it leaves an `aria-label` from the page alone. */
  protected nameIt(words: string) {
    if (words === this.named) return;
    this.named = words;
    this.ariaLabel = words || null;
  }

  protected override createRenderRoot() {
    const root = super.createRenderRoot() as ShadowRoot;
    // A browser clicks again and again while Enter is held. On a command that would arm it, let it go and arm it again.
    root.addEventListener('keydown', (event) => {
      const { key, repeat, target } = event as KeyboardEvent;
      if (repeat && key === 'Enter' && target instanceof HTMLButtonElement && target.getRootNode() === root) event.preventDefault();
    });
    return root;
  }

  /**
   * What is taken away goes back to its default: an attribute removed in HTML, a prop a framework clears, a null from a
   * server. Lit keeps the null, and a limit that is null counts as 0.
   */
  protected override willUpdate(changed: PropertyValues) {
    const own = this as Record<PropertyKey, unknown>;
    for (const name of changed.keys()) if (own[name] === null || own[name] === undefined) own[name] = defaults(this)[name];
  }

  /** Sends an event the way every component here does: it bubbles, and it crosses a shadow root. */
  protected emit<T>(name: string, detail: T, cancelable = false): boolean {
    return this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable }));
  }
}

/**
 * What a page puts in or takes away with `hidden`. It arrives then, and only then: a page that opens, or one that turns to
 * another screen, shows it standing in its place.
 */
export class SpxArrival extends SpxElement {
  static override get observedAttributes() {
    return [...super.observedAttributes, 'hidden'];
  }

  private readonly states = this.attachInternals().states;

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (name === 'hidden' && value === null) this.comes();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (document.readyState === 'complete') this.comes();
  }

  /** CSS reads this once, in the first frame that shows the element. After that it would take a turned page for an arrival. */
  private comes() {
    this.states.add('comes');
    setTimeout(() => this.states.delete('comes'), 100);
  }
}

/** One of a set, such as a tab. `selected` is written by the set around it. */
export interface PickItem extends HTMLElement {
  value: string;
  selected: boolean;
  disabled?: boolean;
}

/** What an item calls when it has something new for its set, so the set looks at every item again. The first update counts, which is how an item added deep inside is found. */
export const tellSet = (item: Element, set: 'spx-bar' | 'spx-dock' | 'spx-options' | 'spx-schematic' | 'spx-seats' | 'spx-timeline') => item.closest<Partial<SpxElement> & Element>(set)?.requestUpdate?.();

const markerOf = (item?: PickItem) => item?.shadowRoot?.querySelector('.marker');

/** Starts the marker of an item from the place another one had, and lets it go home. Caught on the way, it goes on from there. */
const slide = async (item: PickItem & Partial<SpxElement>, from: DOMRect) => {
  await item.updateComplete;
  const marker = markerOf(item);
  if (!marker || stands()) return;
  const to = marker.getBoundingClientRect();
  if (!to.width || !from.width) return;
  // In shares of its own size, so it holds inside a display that is scaled.
  const start = `translate(${((from.x - to.x) / to.width) * 100}%, ${((from.y - to.y) / to.height) * 100}%) scale(${from.width / to.width}, ${from.height / to.height})`;
  const easing = getComputedStyle(marker).getPropertyValue('--spx-motion-ease') || motion.ease.value;
  marker.animate({ transform: [start, 'none'], transformOrigin: ['0 0', '0 0'] }, { duration: time(marker, 'change'), easing });
};

/** A set where one item is current. The items are its children, so a page can write them as plain HTML. */
export abstract class SpxPicker extends SpxElement {
  /** The tag the set looks for among its children. */
  protected abstract readonly item: string;

  /** The `value` of the current item. */
  @property({ reflect: true }) value = '';

  protected get items(): PickItem[] {
    return [...this.querySelectorAll<PickItem>(this.item)];
  }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.onPick);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this.onPick);
  }

  private onPick = (event: Event) => {
    const item = (event.target as Element).closest<PickItem>(this.item);
    if (item && !item.hasAttribute('disabled')) this.pick(item.value);
  };

  /** Asks first: cancelling `update` leaves the current item alone, for a set your own state drives. */
  protected pick(value: string) {
    if (value !== this.value && this.emit('update', { value }, true)) this.value = value;
  }

  /** Writes which item is current. An item that draws a `.marker` gets it from the one before. */
  protected mark() {
    const { items } = this;
    const next = items.find((item) => item.value === this.value);
    const last = next && !next.selected ? markerOf(items.find((item) => item.selected)) : undefined;
    const from = last?.getBoundingClientRect();
    for (const animation of last?.getAnimations() ?? []) animation.cancel();
    for (const item of items) item.selected = item.value === this.value;
    if (next && from) void slide(next, from);
  }

  protected sync = () => this.mark();

  protected override updated() {
    this.sync();
  }
}

/** Registers a tag once, so two copies of the package on one page don't throw. */
export const define = (tag: string, element: CustomElementConstructor): void => {
  if (!customElements.get(tag)) customElements.define(tag, element);
};

/** The states a value or a system can be in, in the order someone should care. */
export const STATUSES = ['neutral', 'rate', 'nominal', 'caution', 'degraded', 'warning'] as const;
export type Status = (typeof STATUSES)[number];

/** `--tone` for text and `--tone-line` for strokes, from a `status` attribute. Red words use the lighter red. */
export const statusTones = css`
  :host {
    --tone: ${c('text')};
    --tone-line: ${c('line-strong')};
  }
  :host([status='rate']) {
    --tone: ${c('rate')};
    --tone-line: ${c('rate')};
  }
  :host([status='nominal']) {
    --tone: ${c('nominal')};
    --tone-line: ${c('nominal')};
  }
  :host([status='caution']) {
    --tone: ${c('caution')};
    --tone-line: ${c('caution')};
  }
  :host([status='degraded']) {
    --tone: ${c('degraded')};
    --tone-line: ${c('degraded')};
  }
  :host([status='warning']) {
    --tone: ${c('warning-text')};
    --tone-line: ${c('warning')};
  }
`;

export const control = css`
  border: ${u(line.control)} solid ${c('line')};
  border-radius: ${u(shape.control)};
  background: ${c('surface')};
  color: ${c('text')};
  transition:
    background-color ${m('press')} linear,
    border-color ${m('press')} linear,
    color ${m('press')} linear,
    transform var(--travel) ${m('ease')};
`;
