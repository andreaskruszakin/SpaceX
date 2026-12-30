import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, SpxElement, type, u } from '../base.ts';
import { clock, spokenTime } from '../flight/format.ts';

/**
 * Time to an event, time since one, or how long something has left. It counts by itself while `running` is set.
 *
 * @element spx-clock
 */
export class SpxClock extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        display: inline-grid;
        gap: var(--spx-label-gap, ${u(4)});
        white-space: nowrap;
        font-variant-numeric: lining-nums tabular-nums;
      }
      .label {
        ${type('label')}
        ${caps}
        color: ${c('text-soft')};
      }
      .time {
        ${type('readout', 'regular', 1)}
      }
      :host([size='body']) .time {
        ${type('body', 'regular', 1.1)}
      }
      .t {
        margin-inline-end: ${u(4.8)};
        font-weight: 300;
        color: ${c('text-soft')};
      }
      /* The colons step back, so the digits read as pairs. */
      .colon {
        margin-inline: 0.043em;
        color: ${c('text-soft')};
      }
    `,
  ];

  /** Names the event, for example "Splashdown time". */
  @property() label = '';

  /** Seconds from the event. Below zero is before it. */
  @property({ type: Number }) seconds = 0;

  /** `event` puts T− or T+ in front. `duration` is a plain length of time, always with hours. */
  @property({ reflect: true }) mode: 'event' | 'duration' = 'event';

  /** Counts one second every second. Leave it off when your own data drives `seconds`. */
  @property({ type: Boolean, reflect: true }) running = false;

  /** `readout` for the strip, `body` under a state. */
  @property({ reflect: true }) size: 'readout' | 'body' = 'readout';

  private timer?: ReturnType<typeof setInterval>;

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.timer);
    this.timer = undefined;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.sync();
  }

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('running') || changed.has('mode')) this.sync();
  }

  /** Counts from the clock on the wall, so a tab that slept catches up instead of falling behind. */
  private sync() {
    clearInterval(this.timer);
    this.timer = undefined;
    if (!this.running) return;
    const step = this.mode === 'duration' ? -1 : 1;
    const from = this.seconds;
    const started = Date.now();
    this.timer = setInterval(() => {
      const next = from + step * Math.round((Date.now() - started) / 1000);
      this.seconds = this.mode === 'duration' ? Math.max(0, next) : next;
    }, 1000);
  }

  protected override render() {
    const before = this.seconds < 0;
    const event = this.mode === 'event';
    const said = event ? `${spokenTime(this.seconds)} ${before ? 'to go' : 'since'}` : spokenTime(this.seconds);
    return html`${this.label ? html`<span class="label">${this.label}</span>` : nothing}
      <span class="time" role="timer" aria-label=${said}
        ><span aria-hidden="true">${event ? html`<span class="t">T${before ? '−' : '+'}</span>` : nothing}${clock(this.seconds, !event)
              .split(':')
              .map((pair, at) => (at ? html`<span class="colon">:</span>${pair}` : pair))}</span></span
      >`;
  }
}

define('spx-clock', SpxClock);

declare global {
  interface HTMLElementTagNameMap {
    'spx-clock': SpxClock;
  }
}
