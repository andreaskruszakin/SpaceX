import { css, type CSSResult, html, LitElement, nothing, type PropertyValues, unsafeCSS } from 'lit';
import { color, font, line, motion, shape, size } from './tokens/index.ts';
import { property } from 'lit/decorators.js';
import type { Token } from './tokens/types.ts';

/**
 * Every length on a display is a number of display px times `--qd-u`. A page sets it once: 1px for a glove at arm's
 * length, 0.75px for a desk. `qd-display` sets it to its own width over 1920, so a whole screen scales like a picture.
 * Registering it as a length makes that division happen on the display itself and not again inside every container.
 */
if (typeof CSS !== 'undefined' && 'registerProperty' in CSS) {
  try {
    CSS.registerProperty({ name: '--qd-u', syntax: '<length>', inherits: true, initialValue: '1px' });
  } catch {
    // Already registered, by another copy of this module on the page.
  }
}

/** A length in display px: `u(size.body)` or `u(57)`. */
export const u = (n: number | Token): CSSResult => unsafeCSS(`calc(${typeof n === 'number' ? n : n.value} * var(--qd-u, 1px))`);

/** A color as its CSS variable, with the token's own value behind it for a page that never loaded quietdark.css. */
export const c = (name: keyof typeof color): CSSResult => unsafeCSS(`var(--qd-color-${name}, ${color[name].value})`);

/** A duration or curve as its CSS variable. */
export const m = (name: keyof typeof motion): CSSResult => unsafeCSS(`var(--qd-motion-${name}, ${motion[name].value})`);

/** Text never goes under 11px on a page. Inside `qd-display` it scales with the picture instead, so the floor drops to 0. */
export const type = (s: keyof typeof size, weight: 'light' | 'regular' | 'bold' = 'regular', leading = 1.2): CSSResult =>
  unsafeCSS(`font: ${font[weight].value} max(calc(${size[s].value} * var(--qd-u, 1px)), var(--qd-type-floor, 11px)) / ${leading} var(--qd-font-family, ${font.family.value}); font-variant-numeric: lining-nums tabular-nums;`);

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
    *,
    *::before,
    *::after {
      transition: none !important;
      animation: none !important;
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

export class QdElement extends LitElement {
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

/** One of a set, such as a tab. `selected` is written by the set around it. */
export interface PickItem extends HTMLElement {
  value: string;
  selected: boolean;
  disabled?: boolean;
}

/** What an item calls when it has something new for its set, so the set looks at every item again. The first update counts, which is how an item added deep inside is found. */
export const tellSet = (item: Element, set: 'qd-bar' | 'qd-dock' | 'qd-options' | 'qd-seats' | 'qd-timeline') => item.closest<Partial<QdElement> & Element>(set)?.requestUpdate?.();

/** A set where one item is current. The items are its children, so a page can write them as plain HTML. */
export abstract class QdPicker extends QdElement {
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

  protected sync = () => {
    for (const item of this.items) item.selected = item.value === this.value;
  };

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
  background: color-mix(in srgb, ${c('well')} 70%, transparent);
  color: ${c('text')};
  transition:
    background-color ${m('press')} linear,
    border-color ${m('press')} linear,
    color ${m('press')} linear,
    transform ${m('press')} ${m('ease')};
`;
