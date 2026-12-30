import { css, html, nothing, svg } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { c, define, grippable, SpxElement, u } from '../base.ts';
import { facing, groundTrack, onSphere, type Vec3 } from '../flight/geometry.ts';
import { Glide } from '../glide.ts';
import { drawGround, EYE, F, ground, watchGround } from '../ground.ts';
import './button.ts';

/** Overlays are drawn on a canvas this many display px high, whatever the size on the page. */
const HIGH = 888;
const RADIUS = 379;
/** How high the path is drawn, in Earth radii. The fit to discovery7 gives 427 km, and the station flies at about 420. */
const UP = 1.067;
/** How far beside the path, in display px, a pass and a flagged stretch are drawn. */
const PASS = 19;
const FLAG = 5.5;
/** Display px per degree on the flat map, from the dots at Bermuda and Mauritius in discovery10: 4.58 across, 4.62 down. */
const DEGREE = 4.6;
const MAX_ZOOM = 8;

export const GLOBE_VIEWS = ['globe', 'map'] as const;
export type GlobeView = (typeof GLOBE_VIEWS)[number];

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  /** A ring in place of the dot, for a point the crew is waiting for. */
  ring?: boolean;
}

/** Something that happens at a point on the path, `at` degrees ahead of the craft. */
export interface PathEvent {
  at: number;
  name?: string;
}

/** A stretch of the orbit in degrees along it, counted from the craft. */
export type Span = readonly [from: number, to: number];

const json = { fromAttribute: (text: string | null) => (text ? JSON.parse(text) : undefined) };
const n = (value: number) => Number(value.toFixed(1));
const trace = (points: readonly (readonly [number, number])[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');
/** Any longitude, as −180 to 180. */
const around = (longitude: number) => ((((longitude + 180) % 360) + 360) % 360) - 180;

/** An `--spx-color` as three numbers for the shader. */
const rgb = (hex: string): Vec3 => {
  const v = Number.parseInt(hex.trim().replace('#', ''), 16);
  return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
};

/** The land in each mode. It fades into the sea on the night side, so by day it is the lighter or the darker of the two. */
const SCREEN = { shore: [0.39, 0.45, 0.57], ice: [0.79, 0.79, 0.87], night: [0.07, 0.11, 0.23], rise: [0.13, 0.13, 0.13] };
const DAYLIGHT = { shore: [0.45, 0.52, 0.66], ice: [0.74, 0.79, 0.88], night: [0.86, 0.89, 0.945], rise: [-0.05, -0.05, -0.04] };

/**
 * The Earth under the craft, as a ball or as a flat map: where the craft is, the path ahead of it, and who can see it.
 * Land is gray and water is nearly the color of space, so the path is the brightest thing on it.
 *
 * It fills the box it is in. Give that box a height.
 *
 * @element spx-globe
 * @fires {CustomEvent<{ latitude: number; longitude: number; zoom: number }>} update - Emitted while someone turns or zooms it.
 */
export class SpxGlobe extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        min-height: 0;
        overflow: hidden;
      }
      .hold {
        position: absolute;
        inset: 0;
        outline-offset: -3px;
      }
      .hold:focus-visible {
        outline: 3px solid ${c('rate')};
      }
      /* A whole Earth wears the ring itself, because its box can run past what it is shown in. */
      .focus {
        display: none;
        fill: none;
        stroke: ${c('rate')};
        stroke-width: 4;
      }
      .hold:focus-visible:has(.focus) {
        outline: 0;
      }
      .hold:focus-visible .focus {
        display: inline;
      }
      :host([turnable]) .hold {
        cursor: grab;
        touch-action: none;
        ${grippable}
      }
      :host([turnable]) .hold:active {
        cursor: grabbing;
      }
      canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        /* Nothing is written in this color. It changes with the mode, and its end is when the ground is painted again. */
        color: ${c('canvas')};
        transition: color 1ms !important;
      }
      .pad {
        --spx-button-size: ${u(66)};
        position: absolute;
        right: ${u(30)};
        top: ${u(27)};
        display: grid;
        grid-template-columns: repeat(6, ${u(33)});
        column-gap: ${u(6.75)};
        row-gap: ${u(14)};
      }
      .pad spx-button {
        --spx-icon-size: ${u(48)};
        grid-column: span 2;
        justify-self: center;
      }
      .pad .up,
      .pad .down {
        grid-column: 3 / span 2;
      }
      .pad .left {
        grid-column: 1 / span 2;
      }
      .pad .in,
      .pad .out {
        --spx-icon-size: ${u(30)};
        margin-block-start: ${u(27)};
      }
      .pad .in {
        grid-column: 2 / span 2;
      }
      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        font-family: var(--spx-font-family, 'Lato', sans-serif);
      }
      .grid,
      .edge {
        fill: none;
        stroke: ${c('line-soft')};
        stroke-width: 1.5;
      }
      .edge {
        stroke: ${c('line')};
        stroke-width: 2.5;
      }
      .path {
        fill: none;
        stroke: ${c('rate')};
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .ahead {
        stroke: color-mix(in srgb, ${c('rate')} 72%, ${c('text')});
        stroke-width: 5;
      }
      .round {
        stroke-width: 3.5;
      }
      .later {
        stroke-width: 2;
        opacity: 0.7;
      }
      .window {
        fill: none;
        stroke: ${c('text')};
        stroke-width: 2.4;
        stroke-linejoin: round;
      }
      .flagged {
        stroke: ${c('warning')};
        stroke-width: 5;
      }
      .place {
        fill: ${c('text')};
      }
      .ring {
        fill: ${c('canvas')};
        stroke: ${c('text')};
        stroke-width: 3;
      }
      text {
        fill: ${c('text')};
        font-size: 12.5px;
        font-weight: 700;
        paint-order: stroke;
        stroke: ${c('canvas')};
        stroke-width: 3px;
        stroke-linejoin: round;
      }
      .craft circle {
        fill: ${c('canvas')};
        stroke: ${c('text')};
        stroke-width: 3;
      }
      .craft .body {
        fill: ${c('text')};
      }
      .craft .stem {
        stroke: ${c('nominal')};
        stroke-width: 2;
      }
      .craft .tag {
        fill: ${c('nominal')};
      }
      .start {
        fill: ${c('warning')};
        stroke: ${c('text')};
        stroke-width: 5;
      }
    `,
  ];

  /** `globe` is the ball seen from space. `map` is the whole Earth laid flat, for a path that goes round more than once. */
  @property({ reflect: true }) view: GlobeView = 'globe';

  /** 1 to 8. At 1 the whole Earth fits. */
  @property({ type: Number }) zoom = 1;

  /** Adds arrows, a button that goes back to the craft, and plus and minus. Dragging is hard in a glove. */
  @property({ type: Boolean, reflect: true }) pad = false;

  /** Degrees north of the point that faces you. */
  @property({ type: Number }) latitude = 21;

  /** Degrees east of the point that faces you. */
  @property({ type: Number }) longitude = 18;

  /** Turns the ball clockwise, in degrees. */
  @property({ type: Number }) tilt = 0;

  /** Keeps a point ahead of the craft in the middle, and leaves `latitude` and `longitude` alone. */
  @property({ type: Boolean, reflect: true }) follow = false;

  /** Lets a finger, a mouse or the arrow keys turn it. */
  @property({ type: Boolean, reflect: true }) turnable = false;

  /** The orbit's tilt against the equator, in degrees. The station's is 51.64. Leave it off to draw no orbit. */
  @property({ type: Number }) inclination?: number;

  /** Longitude where the orbit crosses the equator going north. */
  @property({ type: Number }) node = 0;

  /** How far round the orbit the craft is, in degrees from that crossing. */
  @property({ type: Number }) along = 0;

  /** How much of the orbit to draw in front of the craft, in degrees. 360 is once around. */
  @property({ type: Number }) ahead = 300;

  /** How much of the path ahead is thick, in degrees. The rest of the first turn is thinner, and every turn after it is a faint line. */
  @property({ type: Number }) near = 150;

  /** How much of the orbit already flown to draw, in degrees. */
  @property({ type: Number }) behind = 0;

  /** Stretches of the path marked by a white line beside it, for example when a ground station can hear you. */
  @property({ converter: json }) windows: Span[] = [];

  /** One stretch to watch, drawn red with a ring where it starts. The photograph has one a full turn ahead, 406 to 438. */
  @property({ converter: json }) flagged?: Span;

  /** Points on the path where something happens, each a white dot with its name. */
  @property({ converter: json }) events: PathEvent[] = [];

  /** Places on the ground. The far side hides them by itself. */
  @property({ converter: json }) places: Place[] = [];

  /** Two letters or so on the tag over the craft. */
  @property() tag = '';

  /** Longitude where the sun is overhead. */
  @property({ type: Number, attribute: 'sun-longitude' }) sunLongitude = -30;

  /** Latitude where the sun is overhead, 23.4 at midsummer in the north. */
  @property({ type: Number, attribute: 'sun-latitude' }) sunLatitude = -4;

  @state() private wide = HIGH;
  @query('canvas') private canvas!: HTMLCanvasElement;

  private sizes?: ResizeObserver;
  /** The color of the sea in this mode, read once and again when the mode changes. */
  private water?: Vec3;
  private readonly glide = new Glide<'along'>(this, {});
  /** Where the craft is drawn, on its way to `along`. What a screen reader hears is `along` itself. */
  private at = 0;
  /** What the ground was last drawn with. The path moves over it all day while the ground under it stays the same. */
  private drawn = '';
  private leave?: () => void;

  override connectedCallback() {
    super.connectedCallback();
    this.sizes = new ResizeObserver(() => this.measure());
    this.sizes.observe(this);
    this.leave = watchGround(() => this.requestUpdate());
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes?.disconnect();
    this.leave?.();
  }

  private measure() {
    const { width, height } = this.getBoundingClientRect();
    if (!width || !height) return;
    this.water = undefined;
    this.wide = Math.round((width / height) * HIGH);
    this.requestUpdate();
  }

  private get flat() {
    return this.view === 'map';
  }

  /** What is in the middle. Following, it leads the craft by 35° of its own orbit, so the path ahead stays in view. */
  private get middle() {
    if (!this.follow || this.inclination === undefined) return { latitude: this.latitude, longitude: this.longitude };
    const lead = groundTrack(this.inclination, this.node, this.at + 35);
    return { latitude: lead.latitude * (this.flat && this.zoom === 1 ? 0 : 0.6), longitude: lead.longitude };
  }

  /** The ball's radius, or a degree on the map. The ball shrinks with a narrow box, so a tall phone shows all of it. */
  private get scale() {
    return this.zoom * (this.flat ? Math.max(DEGREE, this.wide / 360) : Math.min(RADIUS, this.wide * 0.44));
  }

  protected override updated() {
    this.paint();
  }

  private readonly turned = () => {
    this.water = undefined;
    this.paint();
  };

  private paint() {
    const { canvas } = this;
    const { clientWidth, clientHeight } = canvas;
    // Three million dots at most, so a globe over a whole window still turns on a small machine.
    const dots = Math.min(2, devicePixelRatio || 1, Math.sqrt(3e6 / Math.max(1, clientWidth * clientHeight)));
    const [across, down] = [clientWidth, clientHeight].map((side) => Math.max(1, Math.round(side * dots))) as [number, number];
    // The shader needs the turn the other way, from the screen to the ground: the transpose, which is what column order gives.
    const { latitude, longitude } = this.middle;
    const go = facing(latitude, longitude, this.tilt);
    const [x, y, z] = [go([1, 0, 0]), go([0, 1, 0]), go([0, 0, 1])];
    const water = (this.water ??= rgb(getComputedStyle(this).getPropertyValue('--spx-color-canvas') || '#0a1029'));
    const view = {
      turn: [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]],
      sun: onSphere(this.sunLatitude, this.sunLongitude),
      half_: [this.wide / 2 / this.scale, HIGH / 2 / this.scale],
      mid: [longitude, latitude],
      level: [this.flat ? 1 : 0],
      px: [HIGH / this.scale / down],
      water,
      ...(water[1]! > 0.5 ? DAYLIGHT : SCREEN),
    };
    const drawn = `${ground} ${across} ${down} ${Object.values(view)}`;
    if (drawn === this.drawn) return;
    this.drawn = drawn;
    const picture = drawGround(across, down, view);
    this.toggleAttribute('ready', picture !== undefined);
    const paper = canvas.getContext('2d');
    if (!paper) return;
    if (canvas.width !== across) canvas.width = across;
    if (canvas.height !== down) canvas.height = down;
    paper.globalCompositeOperation = 'copy';
    if (picture) paper.drawImage(picture, 0, 0, across, down, 0, 0, across, down);
    else paper.clearRect(0, 0, across, down);
  }

  /** From the ground to the overlay, or nothing when the Earth is in the way. */
  private spot(latitude: number, longitude: number, high = 1): [number, number] | undefined {
    const { latitude: la, longitude: lo } = this.middle;
    if (this.flat) return [this.wide / 2 + around(longitude - lo) * this.scale, HIGH / 2 - (latitude - la) * this.scale];
    const [x, y, z] = facing(la, lo, this.tilt)(onSphere(latitude, longitude)).map((v) => v * high) as unknown as [number, number, number];
    const [dx, dy, dz] = [x, y, z - EYE];
    const a = dx * dx + dy * dy + dz * dz;
    const b = 2 * EYE * dz;
    const root = b * b - 4 * a * (EYE * EYE - 1);
    if (root > 0 && (-b - Math.sqrt(root)) / (2 * a) < 0.998) return undefined;
    const k = (F / (EYE - z)) * this.scale;
    return [this.wide / 2 + x * k, HIGH / 2 - y * k];
  }

  /** The orbit between two points along it, as one path with a gap wherever the Earth hides it. */
  private run([from, to]: Span, high = UP): string {
    const { inclination, node } = this;
    if (inclination === undefined) return '';
    const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 1.5));
    let d = '';
    let last: number | undefined;
    for (let i = 0; i <= steps; i++) {
      const place = groundTrack(inclination, node, this.at + from + ((to - from) * i) / steps);
      const p = this.spot(place.latitude, place.longitude, high);
      // On the map the path leaves on one side and comes back on the other.
      const joined = last !== undefined && p && Math.abs(p[0] - last) < 90 * this.scale;
      d += p ? `${joined ? 'L' : 'M'}${n(p[0])} ${n(p[1])}` : '';
      last = p?.[0];
    }
    return d;
  }

  /** A line beside a stretch of the path, always the same number of display px to the right of the way the craft flies. */
  private beside([from, to]: Span, off: number): [number, number][] {
    const { inclination, node } = this;
    if (inclination === undefined) return [];
    const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 1.5));
    const path = Array.from({ length: steps + 1 }, (_, i) => {
      const { latitude, longitude } = groundTrack(inclination, node, this.at + from + ((to - from) * i) / steps);
      return this.spot(latitude, longitude, UP);
    }).filter((p) => p !== undefined);
    return path.map(([x, y], i) => {
      const [a, b] = [path[Math.max(0, i - 1)]!, path[Math.min(path.length - 1, i + 1)]!];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x - ((b[1] - a[1]) / long) * off, y + ((b[0] - a[0]) / long) * off];
    });
  }

  /** What stands in for the ground when it can't be drawn: the edge of the Earth and a line every 30°. */
  private grid() {
    const lines: string[] = [];
    const add = (points: [number, number][]) => {
      let last: number | undefined;
      let d = '';
      for (const [latitude, longitude] of points) {
        const p = this.spot(latitude, longitude);
        d += p ? `${last !== undefined && Math.abs(p[0] - last) < 90 * this.scale ? 'L' : 'M'}${n(p[0])} ${n(p[1])}` : '';
        last = p?.[0];
      }
      lines.push(d);
    };
    const steps = (from: number, to: number, by: number) => Array.from({ length: (to - from) / by + 1 }, (_, i) => from + i * by);
    for (const longitude of steps(-180, 150, 30)) add(steps(-90, 90, 5).map((latitude) => [latitude, longitude]));
    for (const latitude of steps(-60, 60, 30)) add(steps(-180, 180, 5).map((longitude) => [latitude, longitude]));
    return svg`<path class="grid" d=${lines.join('')}/>${this.flat ? nothing : svg`<circle class="edge" cx=${this.wide / 2} cy=${HIGH / 2} r=${n(this.scale)}/>`}`;
  }

  private window(span: Span) {
    if (this.flat) return svg`<path class="window" d=${this.run(span)} transform="translate(0 9)"/>`;
    // Beside the path, with a foot at each end that reaches it.
    const line = this.beside(span, PASS);
    const feet = this.beside(span, 0);
    const [first, last] = [feet[0], feet.at(-1)];
    return first && last ? svg`<path class="window" d="${trace([first, ...line, last])}"/>` : nothing;
  }

  private craft() {
    if (this.inclination === undefined) return nothing;
    const at = groundTrack(this.inclination, this.node, this.at);
    const p = this.spot(at.latitude, at.longitude, UP);
    if (!p) return nothing;
    return svg`<g class="craft" transform="translate(${n(p[0])} ${n(p[1])})">
      ${this.tag ? svg`<path class="stem" d="M0 -20V-36"/><rect class="tag" x="-15" y="-53" width="30" height="18" rx="2"/><text x="0" y="-39" text-anchor="middle" style="fill:var(--spx-color-canvas,#0a1029);stroke:none;font-size:14px">${this.tag}</text>` : nothing}
      <circle r="19"/><path class="body" d="M0 -10C4.6 -6.4 7.4 0 8 8H-8C-7.4 0 -4.6 -6.4 0 -10Z"/>
    </g>`;
  }

  private from?: { x: number; y: number; latitude: number; longitude: number; k: number };

  private down(event: PointerEvent) {
    if (!this.turnable || event.button !== 0) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    const { latitude, longitude } = this.middle;
    const pixels = (this.getBoundingClientRect().height / HIGH) * this.scale;
    // What is under the finger stays under it: the front of the ball is nearer than its edge, so it moves faster.
    this.from = { x: event.clientX, y: event.clientY, latitude, longitude, k: (this.flat ? 1 : ((180 / Math.PI) * (EYE - 1)) / F) / pixels };
  }

  private move(event: PointerEvent) {
    const { from } = this;
    if (from) this.face(from.latitude + (event.clientY - from.y) * from.k, from.longitude - (event.clientX - from.x) * from.k);
  }

  private key(event: KeyboardEvent) {
    const step = { ArrowLeft: [0, -5], ArrowRight: [0, 5], ArrowUp: [5, 0], ArrowDown: [-5, 0] }[event.key];
    if (!step || !this.turnable) return;
    event.preventDefault();
    this.nudge(step[0]!, step[1]!);
  }

  private nudge(up: number, right: number) {
    const { latitude, longitude } = this.middle;
    this.face(latitude + up / this.zoom, longitude + right / this.zoom);
  }

  private face(latitude: number, longitude: number, zoom = this.zoom) {
    this.follow = false;
    this.zoom = Math.min(MAX_ZOOM, Math.max(1, zoom));
    // The map stops a little past the poles, or it could be pushed out of its own window.
    const most = this.flat ? Math.max(8, 98 - HIGH / 2 / this.scale) : 85;
    this.latitude = Math.min(most, Math.max(-most, latitude));
    this.longitude = around(longitude);
    this.emit('update', { latitude: this.latitude, longitude: this.longitude, zoom: this.zoom });
  }

  /** Back to the craft at the size where everything fits, or to 0°, 0° when there is no craft. */
  private home() {
    const { latitude, longitude } = this.inclination === undefined ? { latitude: 0, longitude: 0 } : groundTrack(this.inclination, this.node, this.along);
    this.face(this.flat ? 0 : latitude, longitude, 1);
  }

  private buttons() {
    // The whole map fits from top to bottom, so there is nothing further up or down.
    const whole = this.flat && this.zoom === 1;
    const zoom = (by: number) => this.face(this.middle.latitude, this.middle.longitude, this.zoom * by);
    return html`<div class="pad" @pointerdown=${(event: Event) => event.stopPropagation()} @keydown=${(event: Event) => event.stopPropagation()}>
      <spx-button class="up" icon="up" label="Look north" ?disabled=${whole} @click=${() => this.nudge(20, 0)}></spx-button>
      <spx-button class="left" icon="left" label="Look west" @click=${() => this.nudge(0, -20)}></spx-button>
      <spx-button icon="center" label="Back to the craft" @click=${this.home}></spx-button>
      <spx-button icon="right" label="Look east" @click=${() => this.nudge(0, 20)}></spx-button>
      <spx-button class="down" icon="down" label="Look south" ?disabled=${whole} @click=${() => this.nudge(-20, 0)}></spx-button>
      <spx-button class="in" icon="plus" label="Closer" ?disabled=${this.zoom >= MAX_ZOOM} @click=${() => zoom(1.5)}></spx-button>
      <spx-button class="out" icon="minus" label="Farther" ?disabled=${this.zoom <= 1} @click=${() => zoom(1 / 1.5)}></spx-button>
    </div>`;
  }

  private get said() {
    if (this.inclination === undefined) return 'The Earth';
    const { latitude, longitude } = groundTrack(this.inclination, this.node, this.along);
    const words = (value: number, plus: string, minus: string) => `${Math.abs(value).toFixed(0)} degrees ${value < 0 ? minus : plus}`;
    return `The Earth. The craft is over ${words(latitude, 'north', 'south')}, ${words(longitude, 'east', 'west')}.`;
  }

  protected override render() {
    const { along, places, flagged } = this;
    this.at = this.glide.to({ along }).along;
    const first = flagged && this.inclination !== undefined ? groundTrack(this.inclination, this.node, this.at + flagged[0]) : undefined;
    const start = first && this.spot(first.latitude, first.longitude, UP);
    const bright = Math.min(this.near, this.ahead);
    return html`<div
      class="hold"
      role="group"
      aria-label=${`${this.flat ? 'Map' : 'Globe'}${this.turnable ? '. The arrow keys turn it.' : ''}`}
      tabindex=${this.turnable ? 0 : nothing}
      @pointerdown=${this.down}
      @pointermove=${this.move}
      @pointerup=${() => (this.from = undefined)}
      @pointercancel=${() => (this.from = undefined)}
      @keydown=${this.key}
    >
      <canvas @transitionend=${this.turned}></canvas>
      <svg viewBox="0 0 ${this.wide} ${HIGH}" role="img" aria-label=${this.said}>
        ${svg`
          ${ground === 'none' ? this.grid() : nothing}
          ${this.turnable && !this.flat && this.zoom === 1 ? svg`<circle class="focus" cx=${this.wide / 2} cy=${HIGH / 2} r=${n(this.scale + 10)}/>` : nothing}
          <path class="path later" d=${this.run([Math.max(bright, 360), Math.max(360, this.ahead)])}/>
          <path class="path round" d=${this.run([bright, Math.max(bright, Math.min(360, this.ahead))])}/>
          <path class="path ahead" d=${this.run([-this.behind, bright])}/>
          ${this.windows.map((span) => this.window(span))}
          ${flagged ? svg`<path class="path flagged" d=${this.flat ? this.run(flagged) : trace(this.beside(flagged, FLAG))}/>` : nothing}
          ${start ? svg`<circle class="start" cx=${n(start[0])} cy=${n(start[1])} r="7.5"/>` : nothing}
          ${places.map((place) => {
            const p = this.spot(place.latitude, place.longitude, 1.002);
            return p ? svg`<circle class=${place.ring ? 'ring' : 'place'} cx=${n(p[0])} cy=${n(p[1])} r=${place.ring ? 9 : 3.6}/><text x=${n(p[0] + 14)} y=${n(p[1] + 4.5)}>${place.name}</text>` : nothing;
          })}
          ${this.events.map((event) => {
            const { latitude, longitude } = groundTrack(this.inclination ?? 0, this.node, this.at + event.at);
            const p = this.inclination === undefined ? undefined : this.spot(latitude, longitude, UP);
            return p ? svg`<circle class="place" cx=${n(p[0])} cy=${n(p[1])} r=${this.flat ? 11 : 8.5}/>${event.name ? svg`<text x=${n(p[0] + 14)} y=${n(p[1] + 4.5)}>${event.name}</text>` : nothing}` : nothing;
          })}
          ${this.craft()}`}
      </svg>
      ${this.pad ? this.buttons() : nothing}
    </div>`;
  }
}

define('spx-globe', SpxGlobe);

declare global {
  interface HTMLElementTagNameMap {
    'spx-globe': SpxGlobe;
  }
}
