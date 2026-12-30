import { css, html, nothing, type PropertyValues, svg, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { c, define, focusRing, m, type PickItem, SpxElement, SpxPicker, type Status, statusTones, tellSet, type, u, wrapsControl } from '../base.ts';
import { STRIPES } from './mechanisms.ts';

/** A line someone has to see and nobody has to look at: a pipe with nothing in it, a part that can't be commanded. 3:1 on the canvas. */
const FAINT = css`color-mix(in srgb, ${c('line')} 62%, ${c('canvas')})`;

/** A part of a schematic that can be picked, and where it is. */
interface Part extends PickItem {
  x: number;
  y: number;
  reached: boolean;
}

const n = (value: number) => Number(value.toFixed(2));
/** A number of display px as a length on this display. */
const at = (value: number) => `calc(${n(Number(value) || 0)} * var(--spx-u, 1px))`;

const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * A drawing of pipes, valves and tanks where a part is pressed to read it. It holds the parts and says which one is current.
 *
 * @element spx-schematic
 * @slot - `spx-pipe`, `spx-fitting` and `spx-tank`, each at its own `x` and `y`. Write the parts in the order something flows through them.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone picks another part. Cancel it to keep the current one.
 */
export class SpxSchematic extends SpxPicker {
  static override styles = [
    ...SpxPicker.styles,
    css`
      :host {
        display: block;
        position: relative;
        /* What stands beside the drawing stays within reach of a finger. */
        pointer-events: none;
      }
    `,
  ];

  protected readonly item = ':is(spx-fitting, spx-tank)[value]';

  /** Names the drawing for a screen reader. */
  @property() label = 'Schematic';

  /** How wide the drawing is, in display px. */
  @property({ type: Number }) width = 600;

  /** How high it is, in display px. */
  @property({ type: Number }) height = 200;

  override connectedCallback() {
    super.connectedCallback();
    // One stop for Tab, and the arrows go from part to part, so thirty valves aren't thirty presses.
    this.role ??= 'toolbar';
    this.addEventListener('keydown', this.walk);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.walk);
  }

  /** Goes to the nearest part in the direction of an arrow. What lies along the same pipe comes before what lies closer beside it. */
  private walk = (event: KeyboardEvent) => {
    const way = ARROWS[event.key];
    const parts = this.items as Part[];
    const from = parts.find((part) => part === (event.target as Element).closest(this.item));
    const end = event.key === 'Home' ? parts[0] : event.key === 'End' ? parts.at(-1) : undefined;
    if (!(way || end) || !from || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const far = (part: Part) => {
      if (!way) return part === end ? 0 : Infinity;
      const [x, y] = [part.x - from.x, part.y - from.y];
      const [along, across] = [x * way[0] + y * way[1], Math.abs(x * way[1]) + Math.abs(y * way[0])];
      return along > 4 ? along + 3 * across : Infinity;
    };
    const next = parts.reduce((best, part) => (far(part) < far(best) ? part : best), from);
    if (next === from) return;
    this.reach(next);
    next.focus();
  };

  private reach(next?: Part) {
    for (const part of this.items as Part[]) part.reached = part === next;
  }

  protected override mark() {
    super.mark();
    const parts = this.items as Part[];
    if (!parts.some((part) => part.matches(':focus-within'))) this.reach(parts.find((part) => part.selected) ?? parts[0]);
  }

  protected override updated(changed?: PropertyValues) {
    super.updated();
    if (!changed || changed.has('label')) this.nameIt(this.label);
  }

  protected override render() {
    return html`<div style="width:${at(this.width)};height:${at(this.height)}"><slot @slotchange=${this.sync}></slot></div>`;
  }
}

define('spx-schematic', SpxSchematic);

type Point = readonly [number, number];
/** Half the width of a pipe. */
const WALL = 4;
const BEND = 9;

/** A run of straight pipe with its corners turned. */
const run = (points: Point[]) =>
  points
    .map(([x, y], i) => {
      const [before, after] = [points[i - 1], points[i + 1]];
      if (!before || !after) return `${i ? 'L' : 'M'}${n(x)} ${n(y)}`;
      const toward = ([a, b]: Point) => {
        const long = Math.hypot(a - x, b - y) || 1;
        const cut = Math.min(BEND, long / 2) / long;
        return `${n(x + (a - x) * cut)} ${n(y + (b - y) * cut)}`;
      };
      return `L${toward(before)}Q${n(x)} ${n(y)} ${toward(after)}`;
    })
    .join('');

/** The numbers in `1 3`, or every one of them for `all`. */
const picked = (list: string, i: number) => list.trim() === 'all' || list.split(/\s+/).includes(String(i + 1));

/**
 * Pipes of a schematic that belong together. A full one is solid, an empty one is hollow, one nobody can vouch for is dotted, and in one
 * that flows the marks move the way it goes. A screen reader is told about the parts, so it isn't told about the pipes.
 *
 * @element spx-pipe
 */
export class SpxPipe extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      svg {
        position: absolute;
        overflow: visible;
      }
      path {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: ${2 * WALL};
        transition: stroke ${m('change')} linear;
      }
      [data-is='empty'] path {
        stroke: ${FAINT};
      }
      [data-is] .bore {
        stroke: ${c('canvas')};
        stroke-width: ${2 * WALL - 4};
        opacity: 0;
        transition: opacity ${m('change')} linear;
      }
      [data-is='empty'] .bore {
        opacity: 1;
      }
      /* Two dotted walls and nothing said about what is between them. */
      [data-is='unknown'] path {
        stroke: ${c('line-strong')};
        stroke-dasharray: 3 7;
      }
      [data-is='unknown'] .bore {
        stroke: ${c('canvas')};
        stroke-dasharray: none;
        opacity: 1;
      }
      [data-is='flow'] path {
        stroke: color-mix(in srgb, ${c('rate')} 42%, ${c('canvas')});
      }
      .marks {
        opacity: 0;
        stroke-dasharray: 13 13;
      }
      [data-is='flow'] .marks {
        stroke: ${c('rate')};
        opacity: 1;
        animation: along 700ms linear infinite;
      }
      @keyframes along {
        to {
          stroke-dashoffset: -26;
        }
      }
    `,
  ];

  /** Each corner as `x,y` in display px, from where it comes to where it goes. A semicolon starts another run: `0,40 90,40; 90,40 90,90`. */
  @property() points = '';

  /** The runs that something flows through, by their number from 1, or `all`. */
  @property({ useDefault: true }) flow = '';

  /** The runs with nothing in them, by their number from 1, or `all`. */
  @property({ useDefault: true }) empty = '';

  /** The runs nobody can vouch for, by their number from 1, or `all`: behind a valve whose switches disagree, or when its sensor is quiet. */
  @property({ useDefault: true }) unknown = '';

  protected override render() {
    const runs = this.points
      .split(';')
      .map((text) => text.trim().split(/\s+/).map((pair) => pair.split(',').map(Number) as unknown as Point).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y)))
      .filter((points) => points.length > 1);
    if (!runs.length) return nothing;
    const [across, down] = [0, 1].map((axis) => runs.flat().map((point) => point[axis]!));
    const [left, top] = [Math.min(...across!) - WALL, Math.min(...down!) - WALL];
    const [width, height] = [Math.max(...across!) + WALL - left, Math.max(...down!) + WALL - top];
    return html`<svg viewBox="${n(left)} ${n(top)} ${n(width)} ${n(height)}" style="left:${at(left)};top:${at(top)};width:${at(width)};height:${at(height)}" aria-hidden="true">
      ${runs.map((points, i) => {
        const d = run(points);
        const is = picked(this.unknown, i) ? 'unknown' : picked(this.flow, i) ? 'flow' : picked(this.empty, i) ? 'empty' : 'full';
        return svg`<g data-is=${is}><path d=${d}/><path class="bore" d=${d}/><path class="marks" d=${d}/></g>`;
      })}
    </svg>`;
  }
}

define('spx-pipe', SpxPipe);

/** What fittings and tanks share: a place, a name, and being pressed to be read. */
abstract class SpxPart extends SpxElement implements Part {
  static override shadowRootOptions = wrapsControl;
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .place {
        position: absolute;
      }
      .part {
        display: block;
        position: absolute;
        translate: -50% -50%;
      }
      button.part {
        pointer-events: auto;
        border-radius: ${u(3)};
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .caption {
        display: flex;
        gap: 0.5em;
        position: absolute;
        max-width: ${u(160)};
        ${type('body', 'regular', 1.1)}
        color: ${c('text-soft')};
        white-space: nowrap;
      }
      .name {
        min-width: 0;
        overflow-x: clip;
        text-overflow: ellipsis;
      }
    `,
  ];

  /** Where its middle is, in display px from the left edge of the schematic. */
  @property({ type: Number }) x = 0;

  /** Where its middle is, in display px from the top. */
  @property({ type: Number }) y = 0;

  /** Its name in the schematic. With one, it can be pressed. Without one, it is only drawn. */
  @property({ reflect: true, useDefault: true }) value = '';

  /** What someone would call it: "Oxidizer supply valve". */
  @property() label = '';

  /** A short name drawn beside it: "Supply". A screen reader reads `label`. A tank adds how full it is. */
  @property() caption = '';

  /** Written by `spx-schematic`: this is the current part, so it is lit. */
  @property({ type: Boolean, reflect: true }) selected = false;

  /** Written by `spx-schematic`: the one part that Tab goes to. The arrows go to the others. */
  @property({ type: Boolean }) reached = false;

  /** What it is and how it is, in words. */
  protected abstract said(): string;
  protected abstract figure(): TemplateResult;

  /** What stands behind the caption. */
  protected amount(): TemplateResult | typeof nothing {
    return nothing;
  }

  protected override render() {
    const said = this.said();
    return html`<div class="place" style="left:${at(this.x)};top:${at(this.y)}">${
      this.value
        ? html`<button class="part" type="button" aria-pressed=${this.selected} tabindex=${this.reached ? 0 : -1} aria-label=${said}>${this.figure()}</button>`
        : html`<span class="part" role=${this.label ? 'img' : nothing} aria-label=${this.label ? said : nothing} aria-hidden=${this.label ? nothing : 'true'}>${this.figure()}</span>`
    }${this.caption ? html`<span class="caption" aria-hidden="true"><span class="name">${this.caption}</span>${this.amount()}</span>` : nothing}</div>`;
  }

  protected override updated(changed: PropertyValues) {
    if (changed.has('value')) tellSet(this, 'spx-schematic');
  }
}

const KINDS = { valve: 'valve', pump: 'pump', regulator: 'regulator', check: 'check valve', filter: 'filter', joint: 'joint', outlet: 'outlet' } as const;
type Kind = keyof typeof KINDS;
type Stands = 'open' | 'closed' | 'moving' | 'wrong';
/** What a state is called on each kind. A check valve moves by itself, so it isn't commanded open. */
const STANDS: Partial<Record<Kind, Record<Stands, string>>> = {
  valve: { open: 'open', closed: 'closed', moving: 'moving', wrong: 'not where it was sent' },
  pump: { open: 'running', closed: 'stopped', moving: 'on its way', wrong: 'not doing what it was told' },
  check: { open: 'passing', closed: 'shut', moving: 'moving', wrong: 'stuck' },
  regulator: { open: 'regulating', closed: 'holding', moving: 'moving', wrong: 'out of its limits' },
};

/**
 * One fitting in a pipe: a valve, a pump, a regulator, a check valve, a filter, a joint or an outlet. How it stands is a shape as well
 * as a color. The bar lies along the pipe while a valve is open, and across it while it is closed.
 *
 * @element spx-fitting
 */
export class SpxFitting extends SpxPart {
  static override styles = [
    ...SpxPart.styles,
    css`
      .part {
        width: ${u(60)};
        height: ${u(60)};
      }
      .body {
        fill: ${c('raised')};
        stroke: color-mix(in srgb, ${c('raised')} 62%, ${c('line-strong')});
        stroke-width: 2;
        transition:
          fill ${m('press')} linear,
          stroke ${m('press')} linear;
      }
      .dome,
      .outlet {
        fill: ${c('line-strong')};
      }
      .sign {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 3.5;
      }
      .solid {
        fill: ${c('text')};
        stroke: none;
      }
      .joint {
        fill: none;
        stroke: ${FAINT};
        stroke-width: 3;
      }
      /* A joint and an outlet are too small to be lit as a tile, so the current one has a ring round it. */
      .ring {
        fill: none;
      }
      :host(:is([kind='valve'], [kind='pump'])[state='open']) .body {
        fill: color-mix(in srgb, ${c('nominal')} 34%, ${c('raised')});
        stroke: color-mix(in srgb, ${c('nominal')} 38%, ${c('line')});
      }
      :host([kind='filter']) .body,
      :host([kind='regulator']) .body {
        fill: color-mix(in srgb, ${c('line')} 62%, ${c('canvas')});
        stroke: none;
      }
      /* Shut with nobody holding it shut, or shut for good: it steps back. */
      :host([kind='check'][state='closed']) .sign,
      :host([locked]) .sign {
        stroke: ${FAINT};
      }
      :host([kind='check'][state='closed']) .solid,
      :host([locked]) .solid {
        fill: ${FAINT};
      }
      :host([kind='check'][state='open']) .sign {
        stroke: ${c('rate')};
      }
      :host([kind='check'][state='open']) .solid {
        fill: ${c('rate')};
      }
      :host([locked]) .body {
        fill: none;
        stroke: ${FAINT};
      }
      :host([state='wrong']) .body {
        fill: color-mix(in srgb, ${c('degraded')} 72%, ${c('canvas')});
        stroke: ${c('degraded')};
      }
      :host([state='wrong']) .sign {
        stroke: ${c('canvas')};
      }
      /* The current part is white, and its edge keeps the color of how it stands. Only a part with a value can be current, and naming both makes these outrank every state above. */
      :host([value][selected]) .body {
        fill: ${c('text')};
      }
      :host([value][selected]) .sign {
        stroke: ${c('text-invert')};
      }
      :host([value][selected]) .solid {
        fill: ${c('text-invert')};
      }
      :host([value][selected]) :is(.dome, .outlet) {
        fill: ${c('text')};
      }
      :host([value][selected]) :is(.joint, .ring) {
        stroke: ${c('text')};
        stroke-width: 3;
      }
      @media (hover: hover) {
        button:hover .body,
        button:hover .ring {
          stroke: ${c('text')};
        }
        button:hover .ring {
          stroke-width: 1;
        }
      }
      /* The names stand clear of a gloved finger on the part. A short one is centered on it, and a long one starts where the part does and runs on. */
      .caption {
        left: ${u(-30)};
        justify-content: center;
        min-width: ${u(60)};
        bottom: ${u(34)};
      }
      :host([side='below']) .caption {
        top: ${u(34)};
        bottom: auto;
      }
      /* A regulator has its dome up there. */
      :host([kind='regulator'][side='above']) .caption {
        bottom: ${u(40)};
      }
      /* Beside a pipe that goes up and down, a name above or below would lie on the pipe. */
      :host(:is([side='left'], [side='right'])) .caption {
        bottom: auto;
        translate: 0 -50%;
      }
      :host([side='right']) .caption {
        left: ${u(34)};
        justify-content: flex-start;
      }
      :host([side='left']) .caption {
        right: ${u(34)};
        left: auto;
        justify-content: flex-end;
      }
    `,
  ];

  /** A `valve` opens and closes on command, and a `pump` runs and stops. A `regulator` holds what is behind it at one pressure. A `check` lets things through one way. A `filter`, a `joint` where pipes meet, and an `outlet` where the drawing ends do nothing. */
  @property({ reflect: true }) kind: Kind = 'valve';

  /** `open` lets something through and `closed` doesn't, so a pump that runs is `open`. A valve that was told to go is `moving` until its switches say it is there. `wrong` is one that isn't where it should be. */
  @property({ reflect: true }) state: Stands = 'closed';

  /** Nobody can command it from here, so it is drawn as an outline. */
  @property({ type: Boolean, reflect: true }) locked = false;

  /** The pipe through it goes up and down. */
  @property({ type: Boolean, reflect: true }) vertical = false;

  /** What a pump or a check valve lets through goes to the left, or up in a vertical pipe. */
  @property({ type: Boolean, reflect: true }) reversed = false;

  /** Where the caption stands. On a pipe that goes up and down, `left` and `right` keep it off the pipe. */
  @property({ reflect: true }) side: 'above' | 'below' | 'left' | 'right' = 'above';

  protected override said() {
    const how = STANDS[this.kind]?.[this.state];
    return [this.label || KINDS[this.kind] || KINDS.valve, ...(how ? [`${how}${this.locked ? ' and locked' : ''}`] : [])].join(', ');
  }

  protected override figure() {
    const kind = this.kind in KINDS ? this.kind : 'valve';
    if (kind === 'joint') return html`<svg viewBox="-30 -30 60 60" aria-hidden="true">${svg`<circle class="ring" r="15"/><circle class="joint" r="7.5"/>`}</svg>`;
    if (kind === 'outlet') return html`<svg viewBox="-30 -30 60 60" aria-hidden="true">${svg`<circle class="ring" r="17"/><circle class="outlet" r="10"/>`}</svg>`;
    // What is stuck has the same cross on every kind.
    const tile = kind === 'pump' ? svg`<circle class="body" r="19"/>` : svg`<rect class="body" x="-17" y="-13" width="34" height="26" rx="3"/>`;
    const wrong = this.state === 'wrong';
    const check = kind === 'check';
    // A check valve that lets something through has a gap in its bar. It has a tile only while it is the current part.
    const sign = this.state === 'open' ? (check ? 'M9 -10V-4.5M9 4.5V10' : 'M-9 0H9') : check ? 'M9 -10V10' : 'M0 -7.5V7.5';
    const figure =
      kind === 'regulator'
        ? svg`<path class="body" d="M-22 -14H22V14H-22Z"/><circle class="dome" cx="11" cy="-19" r="13"/>${wrong ? svg`<path class="sign" d="M-7 -7L7 7M7 -7L-7 7"/>` : nothing}`
        : kind === 'filter'
          ? svg`<path class="body" d="M-22 -14H22V14H-22Z"/><path class="sign" stroke-dasharray="4 4" d="M0 -14V14"/>`
          : wrong
            ? svg`${tile}<path class="sign" d="M-7 -7L7 7M7 -7L-7 7"/>`
            : this.state === 'moving'
              ? svg`${tile}<path class="solid" clip-path="url(#pane)" d=${STRIPES}/>`
              : kind === 'pump'
                ? svg`${tile}${this.state === 'open' ? svg`<path class="solid" d="M-7 -10.5L12 0L-7 10.5Z"/>` : svg`<path class="sign" d="M-5 -7.5L8.5 0L-5 7.5Z"/>`}`
                : svg`${!check || this.selected ? tile : nothing}${check ? svg`<path class="solid" d="M-12 -10L6 0L-12 10Z"/>` : nothing}<path class="sign" d=${sign}/>`;
    return html`<svg viewBox="-30 -30 60 60" aria-hidden="true">${svg`<clipPath id="pane"><path d="M-13 -9H13V9H-13Z"/></clipPath><g transform="rotate(${(this.vertical ? 90 : 0) + (this.reversed && (check || kind === 'pump') ? 180 : 0)})">${figure}</g>`}</svg>`;
  }
}

define('spx-fitting', SpxFitting);

/**
 * Half as wide and half as high as a tank is along the middle of its wall, where its shoulders are, and half the gap at the top and the
 * bottom. The wall is as thick as a pipe.
 */
const [WIDE, HIGH, SHOULDER, GAP] = [58, 24.5, 31, 12];
const WALLS = [-1, 1].map((x) => `M${x * GAP} -${HIGH}H${x * SHOULDER}L${x * WIDE} 0L${x * SHOULDER} ${HIGH}H${x * GAP}`).join('');
/** From the middle to the outside of the wall at the top. */
const RIM = HIGH + WALL;

/**
 * A tank in a schematic. Its wall is lit as high as the tank is full.
 *
 * @element spx-tank
 */
export class SpxTank extends SpxPart {
  static override styles = [
    ...SpxPart.styles,
    statusTones,
    css`
      :host {
        --tone-line: ${c('line-strong')};
      }
      .part {
        width: ${u(132)};
        height: ${u(66)};
      }
      .wall,
      .full {
        fill: none;
        stroke: ${FAINT};
        stroke-width: ${2 * WALL};
      }
      .full {
        stroke: var(--tone-line);
      }
      .inside {
        fill: transparent;
        transition: fill ${m('press')} linear;
      }
      :host([selected]) .inside {
        fill: ${c('raised')};
      }
      @media (hover: hover) {
        button:hover .inside {
          fill: ${c('surface')};
        }
        :host([selected]) button:hover .inside {
          fill: ${c('raised')};
        }
      }
      .caption {
        top: ${u(37)};
        translate: -50%;
        ${type('label', 'regular', 1.1)}
      }
      .level {
        color: var(--tone);
      }
    `,
  ];

  /** How full it is, in percent. */
  @property({ type: Number }) level = 100;

  /** Colors the wall, and the number behind the caption. Leave it off while the tank is fine. */
  @property({ reflect: true }) status: Status = 'neutral';

  private get full() {
    return Math.min(100, Math.max(0, Number(this.level) || 0));
  }

  protected override said() {
    return `${this.label || 'Tank'}, ${Math.round(this.full)}% full${this.status === 'neutral' ? '' : `, ${this.status}`}`;
  }

  protected override amount() {
    return html`<span class="level">${Math.round(this.full)}%</span>`;
  }

  protected override figure() {
    const lit = (2 * RIM * this.full) / 100;
    return html`<svg viewBox="-66 -33 132 66" aria-hidden="true">
      ${svg`<clipPath id="level"><rect x="-70" y=${n(RIM - lit)} width="140" height=${n(lit)}/></clipPath>
      <path class="inside" d="M-${WIDE} 0L-${SHOULDER} -${HIGH}H${SHOULDER}L${WIDE} 0L${SHOULDER} ${HIGH}H-${SHOULDER}Z"/>
      <path class="wall" d=${WALLS}/><path class="full" clip-path="url(#level)" d=${WALLS}/>`}
    </svg>`;
  }
}

define('spx-tank', SpxTank);

declare global {
  interface HTMLElementTagNameMap {
    'spx-schematic': SpxSchematic;
    'spx-pipe': SpxPipe;
    'spx-fitting': SpxFitting;
    'spx-tank': SpxTank;
  }
}
