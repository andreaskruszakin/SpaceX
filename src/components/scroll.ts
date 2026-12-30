import { css, html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { c, define, SpxElement, u } from '../base.ts';

/**
 * A part of a screen that scrolls, with a thick thumb beside it that shows how much is left, because nobody scrolls to
 * check when they are strapped in.
 *
 * @element spx-scroll
 * @slot - What scrolls.
 * @cssprop [--spx-scroll-offset=0px] - How far the thumb stands outside the box, for a bar that needs its own margin.
 * @fires {CustomEvent<null>} end - Emitted the first time the foot is reached, for a button that waits until everything has been read.
 */
export class SpxScroll extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: block;
        height: 100%;
        min-height: 0;
      }
      .box {
        height: 100%;
        overflow: hidden auto;
        overscroll-behavior: contain;
        scrollbar-width: none;
      }
      .box:focus-visible {
        outline: ${u(3)} solid ${c('rate')};
        outline-offset: ${u(-3)};
      }
      .thumb {
        position: absolute;
        inset: 0 calc(-1 * var(--spx-scroll-offset, 0px)) auto auto;
        width: ${u(12)};
        background: ${c('line-soft')};
        pointer-events: none;
      }
    `,
  ];

  /** Names the region for a screen reader. */
  @property() label = '';

  /** The id of the child it opens on, such as the step the crew has reached. Its `scroll-margin-top` is kept above it. */
  @property({ attribute: 'opens-on' }) opensOn = '';

  @query('.box') private box!: HTMLElement;
  @state() private thumb = { size: 1, at: 0 };
  private sizes?: ResizeObserver;
  private read = false;
  /** What is inside has drawn itself. Until then it has no height, and its foot is in view with nothing to read. */
  private filled = false;
  /** Where it opened, kept until something scrolls it: a finger, a key or a screen reader. A change of size opens it again. */
  private opened?: number = 0;

  protected override firstUpdated() {
    this.sizes = new ResizeObserver(this.measure);
    this.sizes.observe(this.box);
    this.sizes.observe(this.box.firstElementChild!);
    if (!this.filled) void this.fill();
  }

  private async fill() {
    const inside = [...this.querySelectorAll<SpxElement>('*')].filter(({ localName }) => localName.startsWith('spx-'));
    await Promise.all(inside.map(async (element) => (await customElements.whenDefined(element.localName), element.updateComplete)));
    this.filled = true;
    this.measure();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes?.disconnect();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.firstUpdated();
  }

  private open() {
    const child = this.opensOn && this.querySelector<HTMLElement>(`#${CSS.escape(this.opensOn)}`);
    if (!child) return;
    const margin = Number.parseFloat(getComputedStyle(child).scrollMarginTop) || 0;
    this.box.scrollTop += child.getBoundingClientRect().top - this.box.getBoundingClientRect().top - margin;
    this.opened = this.box.scrollTop;
  }

  private measure = () => {
    if (this.opened !== undefined) this.open();
    const { clientHeight, scrollHeight, scrollTop } = this.box;
    if (!scrollHeight) return;
    this.thumb = { size: clientHeight / scrollHeight, at: scrollTop / scrollHeight };
    if (!this.filled || this.read || scrollTop + clientHeight < scrollHeight - 2) return;
    this.read = true;
    this.emit('end', null);
  };

  private scrolled = () => {
    if (this.box.scrollTop !== this.opened) this.opened = undefined;
    this.measure();
  };

  protected override render() {
    const { size, at } = this.thumb;
    const more = size < 0.998;
    return html`<div class="box" role=${this.label ? 'region' : nothing} aria-label=${this.label || nothing} tabindex=${more ? 0 : -1}
        @scroll=${this.scrolled}><div><slot></slot></div></div>
      ${more ? html`<div class="thumb" style="height:${size * 100}%;transform:translateY(${(at / size) * 100}%)"></div>` : nothing}`;
  }
}

define('spx-scroll', SpxScroll);

declare global {
  interface HTMLElementTagNameMap {
    'spx-scroll': SpxScroll;
  }
}
