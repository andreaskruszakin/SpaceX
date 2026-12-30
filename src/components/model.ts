import { css, html, nothing, svg } from 'lit';
import { property, query } from 'lit/decorators.js';
import { c, define, grippable, SpxElement, type, u } from '../base.ts';
import type { Vec3 } from '../flight/geometry.ts';
import { stands, time } from '../glide.ts';
import { CRAFT, type Craft } from '../model/craft.ts';
import { all, move, type Place, TAU, times, turn } from '../model/mesh.ts';
import { drawModel, models, watchModels } from '../model/render.ts';

export const MODEL_NAMES = ['dragon', 'falcon-9', 'super-heavy', 'starship', 'starship-stack', 'seat'] as const;
export type ModelName = (typeof MODEL_NAMES)[number];

export const PAYLOADS = ['fairing', 'dragon', 'none'] as const;
export type Payload = (typeof PAYLOADS)[number];

/**
 * A value on its way. It gets there without going past, from wherever it is and at whatever speed it has, so a new target never
 * makes it jump. The instruments have `src/glide.ts` for this. That one ends at a set time and never goes faster than its way is
 * long, and a craft that a hand has turned does both.
 */
export interface Glide {
  at: number;
  to: number;
  speed: number;
  /** How fast it closes in, each second. */
  rate: number;
}
/** Divided by the glide of the page in ms, 420 unless somebody changed it, this is the rate that is there by then. */
export const SWIFT = 6700;
/** After a finger lets go the craft runs on like something heavy. */
const LOOSE = 4;

export const glide = (g: Glide, seconds: number) => {
  const gap = g.at - g.to;
  const pull = g.speed + g.rate * gap;
  const left = Math.exp(-g.rate * seconds);
  g.at = g.to + (gap + pull * seconds) * left;
  g.speed = (pull - g.rate * (gap + pull * seconds)) * left;
};

const around = (angle: number) => ((((angle + 180) % 360) + 360) % 360) - 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (low: number, high: number, value: number) => Math.min(high, Math.max(low, value));
const KEYS = ['yaw', 'pitch', 'roll', 'meters', 'nose', 'legs', 'fins', 'flaps'] as const;
type Key = (typeof KEYS)[number];

/**
 * A vehicle in three dimensions, drawn from published measurements in meters: Dragon, Falcon 9, Super Heavy, Starship, the
 * last two stacked, and a crew seat. The craft carries no name, flag or badge.
 *
 * It needs its own import, `spacex-unofficial-design-system/models`. What stands inside it is its still: that shows until the
 * model has drawn, and it stays where there is no WebGL or no script. It fills the box it is in, so give that box a height.
 *
 * @element spx-model
 * @slot - A drawing or a picture of the same craft in the same pose, for the time before the model draws.
 * @fires {CustomEvent<{ yaw: number; pitch: number }>} update - Emitted while someone turns it.
 */
export class SpxModel extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    css`
      :host {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .hold,
      .picture {
        width: 100%;
        height: 100%;
      }
      .hold:focus-visible {
        outline: 3px solid ${c('rate')};
        outline-offset: -3px;
      }
      /* A swipe up or down still scrolls the page, and two fingers still zoom it. */
      :host([turnable]) .hold {
        cursor: grab;
        touch-action: pan-y pinch-zoom;
        ${grippable}
      }
      :host([turnable]) .hold:active {
        cursor: grabbing;
      }
      ::slotted(*) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
      :host([ready]) slot {
        visibility: hidden;
      }
      canvas,
      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      canvas {
        /* Nothing is written in this color. It changes with the mode, and its end is when the craft is lit again. */
        color: ${c('canvas')};
        transition: color 1ms !important;
      }
      svg {
        overflow: visible;
        ${type('label')}
      }
      path {
        fill: none;
        stroke: ${c('line-strong')};
        stroke-width: ${u(1.5)};
      }
      text {
        fill: ${c('text')};
      }
      g[hidden] {
        display: none;
      }
    `,
  ];

  /** Which vehicle. `starship-stack` is Starship standing on Super Heavy. */
  @property({ reflect: true }) name: ModelName = 'dragon';

  /** Degrees it is turned to the right about its own long axis. Without a number it stands the way it is usually shown. */
  @property({ type: Number }) yaw?: number;

  /** Degrees you look down on it from. Below zero you look up at the engines. */
  @property({ type: Number }) pitch?: number;

  /** Degrees the picture leans clockwise. */
  @property({ type: Number }) roll?: number;

  /** 1 fits the whole craft in the box, 2 is twice as large. */
  @property({ type: Number }) zoom = 1;

  /** How many meters the height of the box stands for. Give two models the same number, in boxes of the same height, and they are to scale. Without it the craft fits its box. */
  @property({ type: Number }) scale?: number;

  /** Lets a finger, a mouse or the arrow keys turn it. Home puts it back. */
  @property({ type: Boolean, reflect: true }) turnable = false;

  /** Words for a screen reader, when the name of the vehicle isn't enough. */
  @property() label = '';

  /** Draws lines for its height and width with the numbers in meters. */
  @property({ type: Boolean, reflect: true }) measures = false;

  /** Nothing under it: no shadow on the ground, for a craft that is in space. */
  @property({ type: Boolean, reflect: true }) afloat = false;

  /** Dragon without its trunk, the way it comes home. */
  @property({ type: Boolean, reflect: true }) capsule = false;

  /** What stands on Falcon 9's first stage: the second one with a fairing, or with Dragon. `none` is the first stage alone, the way it lands. */
  @property({ reflect: true }) payload: Payload = 'fairing';

  /** How far Dragon's nose cap is open, 0 to 1. */
  @property({ type: Number }) nose = 0;

  /** How far Falcon 9's legs are out, 0 to 1. */
  @property({ type: Number }) legs = 0;

  /** How far Falcon 9's grid fins are out, 0 to 1. Super Heavy's are always out. */
  @property({ type: Number }) fins = 0;

  /** How far Starship's flaps are out, 0 to 1. At 0 they lie back along the bare side. */
  @property({ type: Number }) flaps = 1;

  @query('canvas') private canvas!: HTMLCanvasElement;
  @query('svg') private lines?: SVGSVGElement;

  private leave?: () => void;
  private sizes?: ResizeObserver;
  private sight?: IntersectionObserver;
  private seen = false;
  private frame = 0;
  private last = 0;
  private drawn = '';
  /** What a hand has added to the pose the page asked for. */
  private turned = { yaw: 0, pitch: 0 };
  private readonly glides = Object.fromEntries(KEYS.map((key) => [key, { at: NaN, to: 0, speed: 0, rate: LOOSE }])) as Record<Key, Glide>;

  override connectedCallback() {
    super.connectedCallback();
    this.sizes = new ResizeObserver(() => this.aim());
    this.sizes.observe(this);
    this.sight = new IntersectionObserver(([entry]) => {
      this.seen = entry!.isIntersecting;
      this.wake();
    });
    this.sight.observe(this);
    this.leave = watchModels(() => {
      // One that came late has the whole picture before it is told.
      if (models !== 'ready' || !this.hasAttribute('ready')) this.wake();
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes?.disconnect();
    this.sight?.disconnect();
    this.leave?.();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private get craft(): Craft {
    return CRAFT[this.name] ?? CRAFT.dragon;
  }

  private get pose() {
    const [yaw, pitch, roll] = this.craft.pose;
    return { yaw: this.yaw ?? yaw, pitch: this.pitch ?? pitch, roll: this.roll ?? roll };
  }

  /** How tall it is with nothing folded out. */
  private get height() {
    if (this.name === 'falcon-9') return { dragon: 64.9, none: 47 }[this.payload as string] ?? this.craft.tall;
    return this.name === 'dragon' && this.capsule ? 4.66 : this.craft.tall;
  }

  /** Half the width and the lowest and highest point of what has to fit. With a scale of its own a craft keeps its place when a part folds out. */
  private extent(nose: number, legs: number) {
    const { wide, out } = this.craft;
    const [up, down] = this.scale ? [0, 0] : [this.name === 'dragon' ? nose : 0, legs];
    return { wide: out ? mix(wide, out.wide, down) : wide, low: out ? out.low * down : 0, tall: this.height + 0.95 * up };
  }

  /** The same right now, on the way there. */
  private get now() {
    return this.extent(this.glides.nose.at, this.glides.legs.at);
  }

  /** How far its shadow reaches on the ground, in meters from the shadow's middle. */
  private shadow(pitch: number, wide: number) {
    return this.afloat ? 0 : (this.craft.foot?.[0] ?? wide) * (1.3 - 0.2 * Math.sin((pitch * TAU) / 360));
  }

  /** Room under the craft for its shadow, as a share of its width. */
  private get floor() {
    return this.afloat ? 0 : 0.16;
  }

  /**
   * How much larger things grow a meter nearer. At eye level the craft is drawn the way an engineer draws, with no perspective,
   * so a flat base is flat and a measure is true. Looking up or down brings the depth in.
   */
  private depth(pitch: number) {
    return this.measures ? 0 : between(0, 1, Math.abs(pitch) / 40) / (1.9 * this.height);
  }

  /** Half the height of the craft as you see it, and how much of its size the near end gains. */
  private reachOf(pitch: number, { wide, low, tall }: { wide: number; low: number; tall: number }): [long: number, lean: number] {
    const [half, p] = [(tall - low) / 2, (pitch * TAU) / 360];
    return [half * Math.cos(p) + wide * Math.abs(Math.sin(p)), half * Math.sin(p) * this.depth(pitch)];
  }

  /** How many meters the height of the box stands for. */
  private get fit(): number {
    const { clientWidth: across, clientHeight: down } = this;
    if (this.scale) return this.scale / this.zoom;
    const extent = this.extent(this.nose, this.legs);
    const { pitch, roll } = this.pose;
    const r = (roll * TAU) / 360;
    const [long, lean] = this.reachOf(pitch, extent);
    const near = extent.wide / (1 - Math.abs(lean));
    const [x, y] = [Math.max(near * Math.abs(Math.cos(r)) + long * Math.abs(Math.sin(r)), this.shadow(pitch, extent.wide)), long * Math.abs(Math.cos(r)) + near * Math.abs(Math.sin(r)) + this.floor * extent.wide];
    // The numbers stand beside the craft and need room of their own.
    const letter = this.lines ? Number.parseFloat(getComputedStyle(this.lines).fontSize) : 0;
    return (2.08 * Math.max((y * down) / Math.max(1, down - 5 * letter), (x * down) / Math.max(1, across - 11 * letter))) / this.zoom;
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>) {
    super.willUpdate(changed);
    // A pose from the page takes the place of one from a hand.
    if (changed.has('yaw') || changed.has('pitch') || changed.has('name')) this.turned = { yaw: 0, pitch: 0 };
    // Another vehicle is another picture. It has nothing to glide from.
    if (changed.has('name')) for (const key of KEYS) this.glides[key].at = NaN;
  }

  protected override updated() {
    this.aim();
  }

  /** Sends every value to where the attributes say, and lets it glide there. */
  private aim() {
    if (!this.hasUpdated || !this.clientHeight) return;
    const { yaw, pitch, roll } = this.pose;
    const { glides } = this;
    const want: Record<Key, number> = { yaw: yaw + this.turned.yaw, pitch: between(-90, 90, pitch + this.turned.pitch), roll, meters: this.fit, nose: this.nose, legs: this.legs, fins: this.fins, flaps: this.flaps };
    const rate = SWIFT / time(this, 'glide');
    const still = stands() || rate === Infinity;
    for (const key of KEYS) {
      const g = glides[key];
      const to = key === 'yaw' && !Number.isNaN(g.at) && !this.from ? g.at + around(want.yaw - g.at) : key in CLAMPED ? between(0, 1, want[key]) : want[key];
      if (Math.abs(to - g.to) > 1e-6) [g.to, g.rate] = [to, rate];
      if (Number.isNaN(g.at) || still) [g.at, g.speed] = [to, 0];
    }
    this.wake();
  }

  /** Asks for one frame. Nothing runs while nothing changes, and nothing at all out of sight. */
  private wake() {
    if (this.frame || !this.seen || !this.isConnected) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const seconds = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0;
    this.last = now;
    let going = false;
    for (const key of KEYS) {
      const g = this.glides[key];
      glide(g, seconds);
      const close = key === 'meters' ? g.to * 1e-4 : key in CLAMPED ? 1e-4 : 0.01;
      if (Math.abs(g.at - g.to) < close && Math.abs(g.speed) < close * 20) [g.at, g.speed] = [g.to, 0];
      else going = true;
    }
    this.paint();
    if (going && this.seen) this.frame = requestAnimationFrame(this.tick);
  };

  /** Turned and leaning, with the middle of the craft at 0. */
  private look(yaw: number): Place {
    const { pitch, roll } = this.glides;
    const { now } = this;
    const { wide, low, tall } = now;
    // Seen from an end, the near half is larger than the far one. This much off the middle, both reach equally far.
    const [long, lean] = this.reachOf(pitch.at, now);
    return all(move(0, this.scale ? 0 : this.floor * wide), turn(2, (-roll.at * TAU) / 360), move(0, -long * lean), turn(0, (pitch.at * TAU) / 360), turn(1, (yaw * TAU) / 360), move(0, -(tall + low) / 2));
  }

  private paint() {
    const { canvas, glides } = this;
    if (!canvas || !this.clientHeight || Number.isNaN(glides.meters.at)) return;
    const dots = Math.min(2, devicePixelRatio || 1);
    const [across, down] = [canvas.clientWidth, canvas.clientHeight].map((side) => Math.max(1, Math.round(side * dots))) as [number, number];
    // Read off the canvas itself. A color it was never asked for has nothing to change from, and then its change goes unheard.
    const day = Number(getComputedStyle(canvas).color.match(/\d+/)?.[0]) > 127;
    // The first pictures are plainer than the still, so with a still inside they wait.
    const picture = models === 'quick' && this.firstElementChild ? undefined : drawModel(across, down, {
      pieces: this.craft.pieces(this),
      moves: { nose: glides.nose.at, legs: glides.legs.at, fins: glides.fins.at, flaps: glides.flaps.at },
      look: this.look(glides.yaw.at),
      lens: [(2 * down) / (across * glides.meters.at), 2 / glides.meters.at, 0.5 / this.height, this.depth(glides.pitch.at)],
      day,
    });
    this.toggleAttribute('ready', picture !== undefined && models === 'ready');
    const paper = canvas.getContext('2d');
    if (!paper) return;
    if (canvas.width !== across) canvas.width = across;
    if (canvas.height !== down) canvas.height = down;
    paper.globalCompositeOperation = 'copy';
    if (picture) paper.drawImage(picture, 0, 0, across, down, 0, 0, across, down);
    else paper.clearRect(0, 0, across, down);
    if (picture && !this.afloat) this.ground(paper, across, down, day);
    this.rule();
  }

  /** What it stands on: a soft shadow, painted behind it. It goes when the craft leans or you look from below. */
  private ground(paper: CanvasRenderingContext2D, across: number, down: number, day: boolean) {
    const { yaw, pitch, roll, meters } = this.glides;
    const { wide, low } = this.now;
    const [up, lean] = [Math.sin((pitch.at * TAU) / 360), Math.abs(Math.sin((roll.at * TAU) / 360))];
    const strength = between(0, 1, 1 + up * 6) * between(0, 1, 1 - lean * 4);
    if (!strength) return;
    const [front, turned] = [this.craft.foot?.[1] ?? 0, (yaw.at * TAU) / 360];
    const [x, y] = this.spot([front * Math.sin(turned), low, front * Math.cos(turned)]).map((at) => (at * down) / this.clientHeight) as [number, number];
    const radius = Math.min(x, across - x, (this.shadow(pitch.at, wide) * down) / meters.at);
    paper.globalCompositeOperation = 'destination-over';
    paper.setTransform(radius, 0, 0, radius * Math.max(0.0875, up), x, y);
    const soft = paper.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, dark] of [[0.3, 0.8], [0.6, 0.55], [0.8, 0.2], [1, 0]] as const) soft.addColorStop(at, `rgb(${day ? '138 145 152' : '2 3 4'} / ${dark * strength})`);
    paper.fillStyle = soft;
    paper.fillRect(-1, -1, 2, 2);
    paper.resetTransform();
  }

  /** Where a point beside the craft is on the picture, whichever way the craft is turned. */
  private spot([x, y, z]: Vec3): [number, number] {
    const at = times(this.look(0), move(x, y, z));
    const k = this.clientHeight / this.glides.meters.at / (1 - at[14]! * this.depth(this.glides.pitch.at));
    return [this.clientWidth / 2 + at[12]! * k, this.clientHeight / 2 - at[13]! * k];
  }

  /** Moves the dimension lines along with the craft. */
  private rule() {
    const { lines } = this;
    if (!lines) return;
    const { wide } = this.now;
    const { across } = this.craft;
    const letter = Number.parseFloat(getComputedStyle(lines).fontSize);
    const gap = (letter * this.glides.meters.at) / this.clientHeight;
    const [left, under] = [-wide - gap, -gap];
    const [high, broad] = lines.querySelectorAll('g') as unknown as [SVGGElement, SVGGElement];
    const draw = (group: SVGGElement, a: Vec3, b: Vec3, side: readonly [number, number]) => {
      const [[ax, ay], [bx, by]] = [this.spot(a), this.spot(b)];
      const long = Math.hypot(bx - ax, by - ay);
      const [nx, ny] = [((by - ay) / (long || 1)) * letter * 0.4, (-(bx - ax) / (long || 1)) * letter * 0.4];
      // Seen from its end a line has no length to read. Until its place is known it isn't shown either.
      group.toggleAttribute('hidden', long < letter);
      group.firstElementChild!.setAttribute('d', `M${ax - nx} ${ay - ny}L${ax + nx} ${ay + ny}M${ax} ${ay}L${bx} ${by}M${bx - nx} ${by - ny}L${bx + nx} ${by + ny}`);
      group.lastElementChild!.setAttribute('x', `${(ax + bx) / 2 + side[0] * letter}`);
      group.lastElementChild!.setAttribute('y', `${(ay + by) / 2 + side[1] * letter}`);
    };
    draw(high, [left, 0, 0], [left, this.height, 0], [-0.7, 0.35]);
    draw(broad, [-across / 2, under, 0], [across / 2, under, 0], [0, 1.4]);
  }

  private from?: { x: number; y: number; yaw: number; pitch: number; k: number; time: number };

  private down(event: PointerEvent) {
    if (!this.turnable || event.button !== 0) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    const { yaw, pitch, meters } = this.glides;
    // The side that faces you stays under the finger. A thin rocket would spin too fast that way, so it turns at most half a degree a pixel.
    const radius = (this.craft.across / 2 / meters.at) * this.clientHeight;
    this.from = { x: event.clientX, y: event.clientY, yaw: yaw.at, pitch: pitch.at, k: Math.min(0.5, 360 / TAU / radius), time: event.timeStamp };
  }

  private pull(event: PointerEvent) {
    const { from } = this;
    if (!from) return;
    const { yaw, pitch } = this.glides;
    const seconds = Math.max(0.004, (event.timeStamp - from.time) / 1000);
    from.time = event.timeStamp;
    const was = { yaw: yaw.at, pitch: pitch.at };
    this.face(from.yaw + (event.clientX - from.x) * from.k, from.pitch + (event.clientY - from.y) * from.k);
    for (const key of ['yaw', 'pitch'] as const) {
      const g = this.glides[key];
      g.at = g.to;
      g.speed = 0.6 * ((g.at - was[key]) / seconds) + 0.4 * g.speed;
    }
  }

  private drop(event: PointerEvent) {
    const { from } = this;
    this.from = undefined;
    if (!from || stands()) return;
    // A finger that stopped before it let go leaves the craft where it is.
    const fresh = event.timeStamp - from.time < 80;
    const { yaw, pitch } = this.glides;
    const far = (g: Glide) => (fresh ? between(-120, 120, g.speed / LOOSE) : 0);
    const [across, up] = [far(yaw), far(pitch)];
    const speeds = [across * LOOSE, up * LOOSE];
    this.face(yaw.at + across, pitch.at + up);
    [yaw, pitch].forEach((g, i) => ([g.speed, g.rate] = [speeds[i]!, LOOSE]));
  }

  private key(event: KeyboardEvent) {
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key];
    if (!this.turnable || (!step && event.key !== 'Home')) return;
    event.preventDefault();
    const { yaw, pitch } = this.pose;
    if (step) this.face(this.glides.yaw.to + step[0]!, this.glides.pitch.to + step[1]!);
    else this.face(yaw, pitch);
  }

  /** Turns it by hand. The page's own pose stays, and Home goes back to it. */
  private face(yaw: number, pitch: number) {
    const { pose } = this;
    this.turned = { yaw: yaw - pose.yaw, pitch: between(-90, 90, pitch) - pose.pitch };
    this.emit('update', { yaw: around(yaw), pitch: pose.pitch + this.turned.pitch });
    this.aim();
  }

  protected override render() {
    const { says, high, across } = this.craft;
    const height = this.measures ? (this.height === this.craft.tall ? high : this.height) : 0;
    const words = `${this.label || says}${height ? `. ${height} meters tall, ${across} meters across` : ''}`;
    return html`<div
      class="hold"
      role="group"
      aria-label=${`Model${this.turnable ? '. The arrow keys turn it.' : ''}`}
      tabindex=${this.turnable ? 0 : nothing}
      @pointerdown=${this.down}
      @pointermove=${this.pull}
      @pointerup=${this.drop}
      @pointercancel=${this.drop}
      @keydown=${this.key}
    >
      <div class="picture" role="img" aria-label=${words}><slot></slot><canvas @transitionend=${this.wake}></canvas></div>
      ${height ? html`<svg aria-hidden="true">${svg`<g hidden><path/><text text-anchor="end">${height} m</text></g><g hidden><path/><text text-anchor="middle">${across} m</text></g>`}</svg>` : nothing}
    </div>`;
  }
}

/** The parts that move, each between 0 and 1. */
const CLAMPED = { nose: 1, legs: 1, fins: 1, flaps: 1 };

define('spx-model', SpxModel);

declare global {
  interface HTMLElementTagNameMap {
    'spx-model': SpxModel;
  }
}
