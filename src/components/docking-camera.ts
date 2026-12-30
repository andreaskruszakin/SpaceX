import { css, html, nothing, type PropertyValues, svg } from 'lit';
import { property, query } from 'lit/decorators.js';
import { c, define, m, SpxElement } from '../base.ts';
import { fixed } from '../flight/format.ts';
import { FOCAL } from '../flight/projection.ts';
import { Glide } from '../glide.ts';
import { all, move, TAU, turn } from '../model/mesh.ts';
import { PORT, PORT_ROOM } from '../model/port.ts';
import { drawModel, models, watchModels } from '../model/render.ts';

/** The eye stands this far in front of the middle of the drawing, in 1/m. Twice as near as that, things are cut off. */
const NEAR = 2;
/** Half the height of the Forward View in display px. The picture is as tall as its box, whatever the size of that is. */
const HALF = 480;
/** The most dots along a side. On a large screen the picture is soft, and a phone or a laptop still keeps up. */
const MOST = 1600;
const RAD = TAU / 360;
/** The square round the target: how far behind the ring it stands, and from its middle to a corner. In meters. */
const DEEP = 1.53;
const REACH = 0.25;

type Pose = 'range' | 'right' | 'up' | 'yaw' | 'pitch' | 'roll' | 'zoom';

/**
 * What a camera in the nose of the craft sees of the station's docking port, drawn from where the craft is. Put it in the
 * `camera` slot of `spx-forward-view`, give both the same `zoom` and attitude, and the port stands where the scales say it is.
 *
 * It needs its own import, `spacex-unofficial-design-system/models`. Without WebGL it stays empty, and the numbers of the
 * Forward View say the same.
 *
 * @element spx-docking-camera
 */
export class SpxDockingCamera extends SpxElement {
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
        background: ${c('void')};
      }
      canvas {
        display: block;
        width: 100%;
        height: 100%;
        /* Nothing is written or outlined in these. They change with the mode, and they are how the drawing knows its colors. */
        color: ${c('canvas')};
        outline: 0 none ${c('nominal')};
        transition: color 1ms !important;
      }
      svg {
        position: absolute;
        top: 0;
        left: 50%;
        height: 100%;
        aspect-ratio: 1;
        transform: translateX(-50%);
        overflow: visible;
        pointer-events: none;
        opacity: 0;
        transition: opacity ${m('change')} linear;
      }
      path {
        fill: none;
        stroke: ${c('nominal')};
        stroke-width: 2.2;
      }
      :host([marks='target'][ready]) svg {
        opacity: 0.9;
      }
    `,
  ];

  /** Meters from the craft's ring to the station's, along the way in. */
  @property({ type: Number }) range = 20;

  /** Meters the craft is to the right of the way in. The port moves to the left. */
  @property({ type: Number }) right = 0;

  /** Meters the craft is above the way in. */
  @property({ type: Number }) up = 0;

  /** Degrees the craft points to the right of straight ahead. */
  @property({ type: Number }) yaw = 0;

  /** Degrees the craft points above straight ahead. */
  @property({ type: Number }) pitch = 0;

  /** Degrees the craft leans clockwise. */
  @property({ type: Number }) roll = 0;

  /** How far the lens is zoomed in. Give it the `zoom` of the Forward View it stands in. */
  @property({ type: Number }) zoom = 2;

  /** What is marked in green: the `target` behind the ring to aim at, or the `guides` round it once the craft is on its way in. */
  @property({ reflect: true }) marks: 'none' | 'target' | 'guides' = 'none';

  @query('canvas') private canvas!: HTMLCanvasElement;

  private pose: Record<Pose, number> = { range: 20, right: 0, up: 0, yaw: 0, pitch: 0, roll: 0, zoom: 2 };
  private readonly glide = new Glide<Pose>(this, {}, ['yaw', 'pitch', 'roll']);
  private seen = false;
  private frame = 0;
  private leave?: () => void;
  private sizes?: ResizeObserver;
  private sight?: IntersectionObserver;

  override connectedCallback() {
    super.connectedCallback();
    this.sizes = new ResizeObserver(this.wake);
    this.sizes.observe(this);
    this.sight = new IntersectionObserver(([entry]) => {
      this.seen = entry!.isIntersecting;
      this.wake();
    });
    this.sight.observe(this);
    this.leave = watchModels(this.wake);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes?.disconnect();
    this.sight?.disconnect();
    this.leave?.();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    this.wake();
  }

  /** One drawing a frame, however many things changed, and none out of sight. */
  private readonly wake = () => {
    if (this.frame || !this.seen) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.paint();
    });
  };

  private paint() {
    const { canvas, pose } = this;
    const paper = canvas?.getContext('2d');
    if (!paper || !canvas.clientHeight) return;
    const dots = Math.min(2, devicePixelRatio || 1, MOST / Math.max(canvas.clientWidth, canvas.clientHeight));
    const [across, down] = [canvas.clientWidth, canvas.clientHeight].map((side) => Math.max(1, Math.round(side * dots))) as [number, number];
    const { color, outlineColor } = getComputedStyle(canvas);
    const long = (NEAR * FOCAL * pose.zoom) / HALF;
    const picture = drawModel(across, down, {
      pieces: PORT,
      moves: { nose: 0, legs: 0, fins: 0, flaps: 0 },
      look: all(move(0, 0, 1 / NEAR), this.view),
      lens: [(long * down) / across, long, NEAR, NEAR],
      day: Number(color.match(/\d+/)?.[0]) > 127,
      box: PORT_ROOM,
      fade: [pose.range + 1.8, 0.16],
      ...(this.marks === 'guides' && { marked: outlineColor.match(/[\d.]+/g)!.slice(0, 3).map((part) => Number(part) / 255) }),
    });
    if (canvas.width !== across) canvas.width = across;
    if (canvas.height !== down) canvas.height = down;
    paper.globalCompositeOperation = 'copy';
    if (picture) paper.drawImage(picture, 0, 0, across, down, 0, 0, across, down);
    else paper.clearRect(0, 0, across, down);
    this.toggleAttribute('ready', picture !== undefined && models === 'ready');
  }

  /** The world as the craft sees it: moved by where the craft is, then turned against its attitude. */
  private get view() {
    const { pose } = this;
    return all(turn(2, pose.roll * RAD), turn(0, -pose.pitch * RAD), turn(1, pose.yaw * RAD), move(-pose.right, -pose.up, -pose.range));
  }

  /** A square on its corner round the target, through the same lens as the picture. */
  private aim() {
    const corners = [[0, REACH], [REACH, 0], [0, -REACH], [-REACH, 0]].map(([x, y]) => {
      const [right, up, near] = all(this.view, move(x!, y!, -DEEP)).slice(12, 15) as [number, number, number];
      return near < -0.05 ? [right, -up].map((side) => ((side * FOCAL * this.pose.zoom) / -near).toFixed(1)).join(' ') : undefined;
    });
    return corners.includes(undefined) ? nothing : svg`<path d="M${corners.join('L')}Z"/>`;
  }

  private get said() {
    const side = (value: number, more: string, less: string) => (Math.abs(value) < 0.005 ? '' : `, ${fixed(Math.abs(value), 2)} meters ${value > 0 ? more : less}`);
    return `The docking port, ${fixed(this.range, 2)} meters ahead. The craft is ${`on the way in${side(this.right, 'to the right', 'to the left')}${side(this.up, 'above', 'below')}`.replace('on the way in, ', '')}`;
  }

  protected override render() {
    const { range, right, up, yaw, pitch, roll, zoom } = this;
    this.pose = this.glide.to({ range, right, up, yaw, pitch, roll, zoom });
    return html`<canvas role="img" aria-label=${this.said} @transitionend=${this.wake}></canvas><svg aria-hidden="true" viewBox="${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}">${this.aim()}</svg>`;
  }
}

define('spx-docking-camera', SpxDockingCamera);

declare global {
  interface HTMLElementTagNameMap {
    'spx-docking-camera': SpxDockingCamera;
  }
}
