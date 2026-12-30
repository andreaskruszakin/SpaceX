import { css, html, nothing, type PropertyValues, unsafeCSS } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { c, define, grippable, m, SpxElement, u } from '../base.ts';
import { stands } from '../glide.ts';
import { icons } from '../icons/icons.ts';
import { CABIN, CABIN_ROOM, DISPLAY, LEDGE, ledge, PRINTED, SEATS } from '../model/cabin.ts';
import { all, move, type Place, size, TAU, times, turn } from '../model/mesh.ts';
import { drawModel, models, watchModels } from '../model/render.ts';
import { type Glide, glide } from './model.ts';

export const LOOKS = ['cabin', 'left', 'center', 'right', 'keys-left', 'keys', 'keys-right'] as const;
export type Look = (typeof LOOKS)[number];

const RAD = TAU / 360;
const LEGEND = "var(--spx-font-legend, 'Barlow', 'DIN Alternate', 'Bahnschrift', sans-serif)";
/** The eye is this many times 1 m in front of the middle of the drawing. Twice as near as that, things are cut off. */
const NEAR = 5;
/** The most dots along a side of the picture behind the displays, and on a machine that couldn't keep up while the camera moved. */
const MOST = 2880;
const FEWER = 1400;
/** A frame of a moving camera that takes longer than this many ms is a slow one. */
const SLOW = 34;
/** One that takes this long is reason enough by itself, because the move may be over before a second one. */
const CRAWL = 200;
/** The least of its sharpness a picture keeps while it moves. */
const LEAST = 0.25;
const STILL = { nose: 0, legs: 0, fins: 0, flaps: 0 };

/** Where a camera looks, in meters; from which side, in degrees; from how far; and half of what has to fit across and down. */
interface Shot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  far: number;
  wide: number;
  high: number;
}
const onLedge = (x: number): Shot => ({ x, y: LEDGE.y, z: LEDGE.z, yaw: 0, pitch: 20, far: 0.6, wide: 0.245, high: 0.09 });
const SHOTS: Record<Look, Shot> = {
  cabin: { x: 0, y: -0.06, z: 0, yaw: 0, pitch: 8, far: 1.5, wide: 0.84, high: 0.3 },
  left: { x: -DISPLAY.apart, y: 0, z: 0, yaw: 0, pitch: 0, far: 0.8, wide: 0.236, high: 0.121 },
  center: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, far: 0.8, wide: 0.236, high: 0.121 },
  right: { x: DISPLAY.apart, y: 0, z: 0, yaw: 0, pitch: 0, far: 0.8, wide: 0.236, high: 0.121 },
  'keys-left': onLedge(-0.455),
  keys: onLedge(0),
  'keys-right': onLedge(0.455),
};
/** What stands in one row. From a place in it the next one is a press away. */
const ROWS: readonly (readonly Look[])[] = [['left', 'center', 'right'], ['keys-left', 'keys', 'keys-right']];
const SAID: Record<Look, string> = {
  cabin: 'whole cabin',
  left: 'left display',
  center: 'center display',
  right: 'right display',
  'keys-left': "commander's keys",
  keys: 'middle keys',
  'keys-right': "pilot's keys",
};
const KEYS = ['x', 'y', 'z', 'yaw', 'pitch', 'far', 'zoom'] as const;
type Key = (typeof KEYS)[number];

/** What stands in the cabin as elements: how wide in meters, how high, and where its middle is. A page fills all but the last. */
const PLANES = {
  left: { wide: DISPLAY.wide, high: DISPLAY.high, at: move(-DISPLAY.apart, 0) },
  center: { wide: DISPLAY.wide, high: DISPLAY.high, at: move(0, 0) },
  right: { wide: DISPLAY.wide, high: DISPLAY.high, at: move(DISPLAY.apart, 0) },
  keys: { wide: LEDGE.wide, high: LEDGE.high, at: ledge },
  printed: { wide: PRINTED.wide, high: PRINTED.high, at: move(0, PRINTED.y, PRINTED.z) },
} as const;
type Plane = keyof typeof PLANES;
const NAMES = Object.keys(PLANES) as Plane[];
const DISPLAYS = NAMES.slice(0, 3);
/** What a page can fill. */
const FILLED = NAMES.slice(0, 4) as Exclude<Plane, 'printed'>[];
/** Which of the four somebody stands at. */
const planeOf = (look: Look) => (look.startsWith('keys') ? 'keys' : look) as Plane | 'cabin';
/** A pointer that moved less than this many px has pressed and not dragged. */
const PRESS = 4;

const between = (low: number, high: number, value: number) => Math.min(high, Math.max(low, value));
/** Whether any of a box round a piece can be in the picture: not when all of its corners are off the same side, or behind the eye. */
const inPicture = (place: Place, [wide, low, high]: readonly number[], [across, down, , depth]: readonly number[]) => {
  const corners = [low!, high!].flatMap((y) => [-wide!, wide!].flatMap((x) => [-wide!, wide!].map((z) => times(place, move(x, y, z)).slice(12, 15) as [number, number, number])));
  const off = [(x: number, _: number, w: number) => x > w, (x: number, _: number, w: number) => x < -w, (_: number, y: number, w: number) => y > w, (_: number, y: number, w: number) => y < -w, (_: number, __: number, w: number) => w < 0];
  return !off.some((side) => corners.every(([x, y, z]) => side(x * across!, y * down!, 1 - z * depth!)));
};

/**
 * The cabin of Crew Dragon in three dimensions, with your displays and keys live in it. Put a `spx-display` in each of the
 * three slots and the panels of keys in the fourth. They stay elements: they take a finger and the keyboard, and a screen
 * reader finds them.
 *
 * From the whole cabin a press goes to a display or to a third of the keys, and a drag looks round. A press beside them,
 * the button in the corner or Escape goes back. It needs its own import, `spacex-unofficial-design-system/models`, and a
 * height. Without WebGL the cabin is a dark ground.
 *
 * @element spx-cockpit
 * @slot left - The display on the commander's side.
 * @slot center - The display in the middle.
 * @slot right - The display on the pilot's side.
 * @slot keys - The keys under the displays, 6200 display px wide.
 * @fires {CustomEvent<{ value: string }>} update - Emitted when someone goes to a display, to the keys or back.
 */
export class SpxCockpit extends SpxElement {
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
        container-type: size;
        /* The cabin is hardware, so it is as dark behind white displays. */
        background: #08090b;
        ${grippable}
      }
      canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      .hold {
        position: absolute;
        inset: 0;
        cursor: grab;
        touch-action: pan-y pinch-zoom;
      }
      .hold:active,
      .go:active {
        cursor: grabbing;
      }
      :host(:not([look='cabin'])) .hold:not(:active) {
        cursor: zoom-out;
      }
      .front {
        pointer-events: none;
      }
      .plane,
      .go {
        position: absolute;
        top: 0;
        left: 0;
        transform-origin: 0 0;
      }
      .plane {
        --spx-type-floor: 0px;
      }
      /* Until the camera has put it somewhere, it has no place to be seen at. */
      .plane:not([style]) {
        visibility: hidden;
      }
      :host([moving]) .plane {
        will-change: transform;
      }
      .plane:not([inert]) {
        -webkit-user-select: auto;
        user-select: auto;
      }
      .keys {
        --spx-u: calc(var(--wide) / 6200);
      }
      ::slotted(*) {
        width: 100%;
      }
      /* The handle stands out of the panel, so what holds it keeps its depth. */
      ::slotted([slot='keys']) {
        --spx-handle-reach: 230;
        transform-style: preserve-3d;
      }
      .keys {
        transform-style: preserve-3d;
      }
      .printed {
        --spx-u: calc(var(--wide) / 1460);
        pointer-events: none;
      }
      /* The red sign and the number on each cover. */
      .number {
        position: absolute;
        inset: auto auto ${u(14)} ${u(62)};
        display: flex;
        align-items: center;
        justify-content: space-evenly;
        width: ${u(74)};
        height: ${u(50)};
        border-radius: ${u(6)};
        background: #1a1b1e;
        box-shadow: inset 0 0 0 ${u(1)} rgb(255 255 255 / 0.06);
        font: 600 ${u(33)} / 1 ${unsafeCSS(LEGEND)};
        color: #c9ccd2;
      }
      .number:last-child {
        inset-inline: auto ${u(62)};
        flex-direction: row-reverse;
      }
      .number i {
        width: ${u(15)};
        height: ${u(21)};
        background: ${c('guard')};
        clip-path: polygon(50% 100%, 12% 52%, 12% 18%, 34% 0, 66% 0, 88% 18%, 88% 52%);
      }
      .number:last-child i {
        clip-path: polygon(18% 24%, 60% 24%, 60% 0, 78% 0, 78% 24%, 82% 24%, 82% 100%, 18% 100%);
      }
      .plane:focus {
        outline: none;
      }
      .go {
        display: grid;
        grid-auto-columns: 1fr;
        grid-auto-flow: column;
        touch-action: pan-y pinch-zoom;
        cursor: zoom-in;
      }
      .go button {
        position: relative;
        cursor: inherit;
        touch-action: inherit;
      }
      /* From far away the keys are lower than a finger is wide. Nothing else to press is under them. */
      .go.keys button::after {
        content: '';
        position: absolute;
        inset: 0 0 auto;
        height: max(100%, var(--finger, 0px));
      }
      /* The way back, and along the row. Beside a display on a wide picture, in one line under it on a high one. */
      nav {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      nav button {
        --side: 44px;
        --in: 6px;
        position: absolute;
        display: grid;
        place-items: center;
        width: var(--side);
        height: var(--side);
        border-radius: 50%;
        background: #41454e;
        color: #f2f4f6;
        pointer-events: auto;
        cursor: pointer;
        opacity: 1;
        transition: opacity ${m('change')} ${m('ease')}, background-color ${m('press')} linear;
      }
      @starting-style {
        nav button {
          opacity: 0;
        }
      }
      nav svg {
        width: 28px;
        height: 28px;
        fill: currentColor;
      }
      :is(.before, .after) svg {
        width: 44px;
        height: 44px;
      }
      .home {
        top: var(--in);
        left: var(--in);
      }
      .before,
      .after {
        top: calc(50% - var(--side) / 2);
      }
      .before {
        left: var(--in);
      }
      .after {
        right: var(--in);
      }
      @media (hover: hover) {
        .go button:hover {
          background: rgb(255 255 255 / 0.04);
        }
        nav button:hover {
          background: #555a65;
        }
      }
      @container (max-aspect-ratio: 4 / 3) {
        :is(.home, .before, .after) {
          top: auto;
          bottom: 14px;
        }
        .home {
          left: calc(50% - var(--side) / 2);
        }
        .before {
          left: calc(50% - var(--side) * 1.5 - 12px);
        }
        .after {
          right: calc(50% - var(--side) * 1.5 - 12px);
        }
      }
    `,
  ];

  /** Where the camera is: the whole `cabin`, one display, or the `keys` on the left, in the middle or on the right. */
  @property({ reflect: true }) look: Look = 'cabin';

  /** Degrees you have moved round to the right of the middle. */
  @property({ type: Number }) yaw = 0;

  /** Degrees you have moved up. */
  @property({ type: Number }) pitch = 0;

  /** Leaves out the seats in front of the displays. */
  @property({ type: Boolean, reflect: true, attribute: 'no-seats' }) noSeats = false;

  /** Names the cabin for a screen reader. */
  @property() label = 'Cockpit';

  @query('.back') private back!: HTMLCanvasElement;
  @query('.front') private front!: HTMLCanvasElement;
  @state() private near: Look = 'cabin';

  private readonly glides = Object.fromEntries(KEYS.map((key) => [key, { at: NaN, to: 0, speed: 0, rate: 1 }])) as Record<Key, Glide>;
  private turned = { yaw: 0, pitch: 0 };
  private wide = new Map<Plane, number>();
  private seen = false;
  private frame = 0;
  private last = 0;
  /** How sharp the picture is while the camera moves. At rest it is always 1. */
  private sharp = 1;
  private slow = 0;
  private leave?: () => void;
  private sizes?: ResizeObserver;
  private sight?: IntersectionObserver;
  private asleep?: MutationObserver;
  /** Where the camera was, when what had the focus is about to go or to be switched off. */
  private leaves?: Look;

  override connectedCallback() {
    super.connectedCallback();
    this.role = 'group';
    this.sizes = new ResizeObserver(() => this.aim(true));
    this.sizes.observe(this);
    this.sight = new IntersectionObserver(([entry]) => {
      this.seen = entry!.isIntersecting;
      this.wake();
    });
    this.sight.observe(this);
    this.leave = watchModels(() => this.wake());
    this.asleep = new MutationObserver(this.wake);
    this.asleep.observe(this, { subtree: true, attributeFilter: ['asleep'] });
    this.addEventListener('keydown', this.escape);
    this.addEventListener('focusin', this.follow);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes?.disconnect();
    this.sight?.disconnect();
    this.asleep?.disconnect();
    this.leave?.();
    this.removeEventListener('keydown', this.escape);
    this.removeEventListener('focusin', this.follow);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (changed.has('look') || changed.has('yaw') || changed.has('pitch')) this.turned = { yaw: 0, pitch: 0 };
    this.nameIt(this.label);
    const near = this.shot === SHOTS.cabin ? 'cabin' : this.look;
    this.leaves = this.hasUpdated && planeOf(near) !== planeOf(this.near) && this.matches(':focus-within') ? this.near : undefined;
    this.near = near;
  }

  protected override updated() {
    this.aim();
    // Whoever is here with a keyboard goes where the camera goes. Back in the cabin that is the thing they were at.
    if (!this.leaves || this.renderRoot.querySelector('nav :focus')) return;
    const at = this.near === 'cabin' ? `[data-look="${this.leaves}"]` : `.plane[data-plane="${planeOf(this.near)}"]`;
    this.leaves = undefined;
    this.renderRoot.querySelector<HTMLElement>(at)?.focus({ preventScroll: true });
  }

  private get shot() {
    return SHOTS[this.look] ?? SHOTS.cabin;
  }

  /** Half the height of the box over how far away the picture is, so that everything the shot asks for is in it. */
  private zoomOf({ wide, high, far }: Shot) {
    return far / Math.max(high, (wide * this.clientHeight) / Math.max(1, this.clientWidth));
  }

  private aim(now = false) {
    if (!this.hasUpdated || !this.clientHeight) return;
    const { shot, glides } = this;
    const loose = this.near === 'cabin' ? [32, -10, 24] : [24, -14, 24];
    this.turned.yaw = between(-loose[0]!, loose[0]!, this.yaw + this.turned.yaw) - this.yaw;
    this.turned.pitch = between(loose[1]!, loose[2]!, this.pitch + this.turned.pitch) - this.pitch;
    const want: Record<Key, number> = { ...shot, yaw: shot.yaw + this.yaw + this.turned.yaw, pitch: shot.pitch + this.pitch + this.turned.pitch, zoom: Math.log(this.zoomOf(shot)) };
    for (const key of KEYS) {
      const g = glides[key];
      [g.to, g.rate] = [want[key], this.from ? 40 : 9];
      if (now || Number.isNaN(g.at) || stands()) [g.at, g.speed] = [g.to, 0];
    }
    this.wake();
  }

  private readonly wake = () => {
    if (this.frame || !this.seen || !this.isConnected) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  private readonly tick = (now: number) => {
    this.frame = 0;
    // All of the time that went by counts, so the camera arrives as soon on a machine that shows three frames as on one that shows sixty.
    const seconds = this.last ? (now - this.last) / 1000 : 0;
    this.last = now;
    // Two slow frames in a row are a machine that can't keep up. It gets as many dots as it has time for.
    this.slow = seconds * 1000 > CRAWL ? 2 : seconds * 1000 > SLOW ? this.slow + 1 : 0;
    if (this.slow > 1) [this.sharp, this.slow] = [Math.max(LEAST, this.sharp * Math.sqrt(SLOW / 1000 / seconds)), 0];
    let going = false;
    for (const key of KEYS) {
      const g = this.glides[key];
      glide(g, seconds);
      const close = key === 'yaw' || key === 'pitch' ? 0.01 : 1e-4;
      if (Math.abs(g.at - g.to) < close && Math.abs(g.speed) < close * 20) [g.at, g.speed] = [g.to, 0];
      else going = true;
    }
    const rest = !going && !this.from;
    this.toggleAttribute('moving', !rest);
    this.place(rest);
    this.paint(rest);
    // One slow moment is forgotten: the next move starts a little sharper.
    if (rest) this.sharp = Math.min(1, this.sharp * 1.4);
    if (going && this.seen) this.frame = requestAnimationFrame(this.tick);
  };

  /** The cabin as the eye sees it, in meters, with the eye at 0. */
  private view(at: (key: Key) => number): Place {
    return all(move(0, 0, -at('far')), turn(0, at('pitch') * RAD), turn(1, -at('yaw') * RAD), move(-at('x'), -at('y'), -at('z')));
  }

  /** Puts the four planes where the cabin has them. At rest each is laid out at the size it is seen at, so hairlines stay hairlines. */
  private place(rest: boolean) {
    const { clientWidth: across, clientHeight: down, glides } = this;
    const [now, goal] = [(key: Key) => glides[key].at, (key: Key) => glides[key].to];
    const seenAt = (at: (key: Key) => number, name: Plane) => {
      const far = -times(this.view(at), PLANES[name].at)[14]!;
      return (PLANES[name].wide * Math.exp(at('zoom')) * down) / 2 / Math.max(0.2, far);
    };
    const eye = (Math.exp(now('zoom')) * down) / 2;
    // The browser's camera. A meter as far off as the picture is comes out in px, and up is down.
    const k = eye / now('far');
    const lens = all(move(across / 2, down / 2), [k, 0, 0, 0, 0, -k, 0, 0, 0, 0, 0, -k / eye, 0, 0, 1, 0]);
    const view = this.view(now);
    for (const name of NAMES) {
      const { wide, high, at } = PLANES[name];
      const long = Math.round(rest ? seenAt(goal, name) : Math.max(this.wide.get(name) ?? 0, seenAt(goal, name)));
      this.wide.set(name, long);
      const px = wide / long;
      const place = all(lens, view, at, move(-wide / 2, high / 2), size(px, -px, px));
      for (const plane of this.renderRoot.querySelectorAll<HTMLElement>(`[data-plane="${name}"]`)) {
        plane.style.width = `${long}px`;
        plane.style.height = `${(long * high) / wide}px`;
        plane.style.setProperty('--wide', `${long}px`);
        plane.style.setProperty('--finger', `${(50 * long) / Math.max(1, seenAt(now, name))}px`);
        plane.style.transform = `matrix3d(${place.join()})`;
      }
    }
  }

  private paint(rest: boolean) {
    const { back, front, glides } = this;
    const { clientWidth, clientHeight } = this;
    const dots = Math.min(2, devicePixelRatio || 1, (this.sharp < 1 ? FEWER : MOST) / Math.max(clientWidth, clientHeight)) * (rest ? 1 : this.sharp);
    const [across, down] = [clientWidth, clientHeight].map((side) => Math.max(1, Math.round(side * dots))) as [number, number];
    const long = NEAR * Math.exp(glides.zoom.at);
    const look = all(move(0, 0, 1 / NEAR), this.view((key) => glides[key].at));
    const scene = {
      moves: STILL,
      look,
      lens: [(long * down) / across, long, NEAR, NEAR],
      day: false,
      // A display that is asleep gives no light.
      inside: DISPLAYS.flatMap((name) => [...times(look, PLANES[name].at).slice(12, 15), this.querySelector(`:scope > [slot=${name}]:not([asleep])`) ? 0.05 : 0]),
    };
    const seats = this.noSeats ? [] : SEATS.filter(({ piece, at }) => inPicture(at ? times(look, at) : look, piece.box, scene.lens));
    for (const [canvas, pieces, box] of [[back, CABIN, CABIN_ROOM], [front, seats, undefined]] as const) {
      const paper = canvas.getContext('2d');
      if (!paper) return;
      if (canvas.width !== across) canvas.width = across;
      if (canvas.height !== down) canvas.height = down;
      const picture = pieces.length ? drawModel(across, down, { ...scene, pieces: [...pieces], ...(box && { box }) }) : undefined;
      paper.globalCompositeOperation = 'copy';
      if (picture) paper.drawImage(picture, 0, 0, across, down, 0, 0, across, down);
      else paper.clearRect(0, 0, across, down);
    }
    this.toggleAttribute('ready', models === 'ready');
  }

  private go(value: Look) {
    if (value === this.look || !this.emit('update', { value }, true)) return;
    this.look = value;
  }

  private readonly escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || this.near === 'cabin') return;
    event.preventDefault();
    this.go('cabin');
  };

  /** Tab goes along the keys, and the camera goes with it. */
  private readonly follow = (event: FocusEvent) => {
    const key = event.target as HTMLElement;
    const row = this.querySelector(':scope > [slot=keys]');
    // A finger that presses a key at the edge would lose it if the camera moved then.
    if (!this.near.startsWith('keys') || key === row || !row?.contains(key) || !(event.composedPath()[0] as Element).matches(':focus-visible')) return;
    const [{ left, width }, all] = [key.getBoundingClientRect(), row.getBoundingClientRect()];
    const share = (left + width / 2 - all.left) / all.width;
    this.go(ROWS[1]![between(0, 2, Math.floor(share * 3))]!);
  };

  private from?: { x: number; y: number; yaw: number; pitch: number; far: number };
  /** The last press was a drag, so the click that comes after it goes nowhere. */
  private swung = false;

  private down(event: PointerEvent) {
    if (event.button) return;
    this.swung = false;
    this.from = { x: event.clientX, y: event.clientY, ...this.turned, far: 0 };
  }

  private move(event: PointerEvent) {
    const { from } = this;
    if (!from) return;
    const [x, y] = [event.clientX - from.x, event.clientY - from.y];
    from.far = Math.max(from.far, Math.hypot(x, y));
    if (from.far < PRESS) return;
    // Only now, because whoever has the pointer gets its click too, and a press is for the button under it.
    if (!this.swung) (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.swung = true;
    this.turned = { yaw: from.yaw - (x / this.clientWidth) * 90, pitch: from.pitch + (y / this.clientHeight) * 60 };
    this.aim();
  }

  private up() {
    this.from = undefined;
    this.aim();
  }

  private press(value: Look, { detail }: MouseEvent) {
    if (!detail || !this.swung) this.go(value);
  }

  protected override render() {
    const { near } = this;
    const row = ROWS.find((looks) => looks.includes(near));
    const [before, after] = [-1, 1].map((step) => row?.[row.indexOf(near) + step]);
    const button = (name: string, icon: keyof typeof icons, look?: Look) => (look ? html`<button class=${name} aria-label="Go to the ${SAID[look]}" @click=${() => this.go(look)}><svg viewBox="0 0 32 32" aria-hidden="true">${unsafeSVG(icons[icon])}</svg></button>` : nothing);
    return html`
      <canvas class="back" aria-hidden="true"></canvas>
      <div class="hold" @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.up} @click=${(event: MouseEvent) => this.press('cabin', event)}></div>
      <div class="plane printed" data-plane="printed" aria-hidden="true"><span class="number"><i></i>5</span><span class="number"><i></i>6</span></div>
      ${FILLED.map(
        (name) => html`<div class="plane ${name}" data-plane=${name} tabindex="-1" role="group" aria-label=${name === 'keys' ? 'Keys' : `The ${SAID[name]}`} ?inert=${planeOf(near) !== name}><slot name=${name} @slotchange=${this.wake}></slot></div>`,
      )}
      ${near === 'cabin'
        ? FILLED.map(
            (name) => html`<div class="go ${name}" data-plane=${name} @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.up}>
              ${(name === 'keys' ? ROWS[1]! : [name]).map((look) => html`<button data-look=${look} aria-label="Go to the ${SAID[look]}" @click=${(event: MouseEvent) => this.press(look, event)}></button>`)}
            </div>`,
          )
        : nothing}
      <canvas class="front" aria-hidden="true"></canvas>
      ${near === 'cabin' ? nothing : html`<nav part="ways" aria-label="Look around">${button('home', 'back', 'cabin')}${button('before', 'left', before)}${button('after', 'right', after)}</nav>`}`;
  }
}

define('spx-cockpit', SpxCockpit);

declare global {
  interface HTMLElementTagNameMap {
    'spx-cockpit': SpxCockpit;
  }
}
