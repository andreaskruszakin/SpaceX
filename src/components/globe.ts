import { css, html, nothing, type PropertyValues, svg } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { EARTH } from '../assets.ts';
import { c, define, QdElement } from '../base.ts';
import { facing, groundTrack, onSphere, type Vec3 } from '../flight/geometry.ts';

/** The camera stands 3.1 radii from the middle of the Earth, solved from eleven points of coast in one photograph. */
const EYE = 3.14;
const F = Math.sqrt(EYE * EYE - 1);
/** Overlays are drawn on a canvas this many display px high, whatever the size on the page. */
const HIGH = 888;
const RADIUS = 370;
/** 400 km up, in Earth radii. */
const UP = 1.063;

const VERTEX = `attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}`;
const FRAGMENT = `precision highp float;
varying vec2 p;uniform sampler2D map;uniform mat3 turn;uniform vec3 sun,water,shore,ice;uniform float px;
const float D=${EYE.toFixed(4)},F=${F.toFixed(5)};
void main(){
  float r=length(p),edge=1.-smoothstep(1.-px,1.,r);
  if(edge<=0.){gl_FragColor=vec4(0.);return;}
  vec2 q=p*min(1.,(1.-px*.5)/max(r,.0001))/F;
  float k=1.+dot(q,q),t=(D-sqrt(max(0.,D*D-k*(D*D-1.))))/k;
  vec3 n=vec3(q*t,D-t),w=turn*n;
  vec2 uv=vec2(atan(w.x,w.z)/6.2831853+.5,.5-asin(clamp(w.y,-1.,1.))/3.1415927);
  float land=texture2D(map,uv).r,day=smoothstep(-.16,.22,dot(w,sun));
  float limb=smoothstep(0.,.34,n.z-1./D);
  vec3 lit=mix(vec3(.13,.16,.28)+land*.1,mix(shore,ice,pow(smoothstep(.36,1.,land),1.25)),day)*mix(.86,1.,limb);
  vec3 sea=water*mix(.72,1.,day);
  gl_FragColor=vec4(mix(sea,lit,smoothstep(.1,.42,land)),1.)*edge;
}`;

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

/** A stretch of the orbit in degrees along it, counted from the craft. */
export type Span = readonly [from: number, to: number];

const json = { fromAttribute: (text: string | null) => (text ? JSON.parse(text) : []) };
const n = (value: number) => Number(value.toFixed(1));

/** An `--qd-color` as three numbers for the shader. */
const rgb = (hex: string): Vec3 => {
  const v = Number.parseInt(hex.trim().replace('#', ''), 16);
  return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
};

/**
 * The Earth under the craft: where it is, the path ahead of it, and who can see it. Land is gray and water is nearly the
 * colour of space, so the path is the brightest thing on it.
 *
 * It fills the box it is in. Give that box a height.
 *
 * @element qd-globe
 * @fires {CustomEvent<{ latitude: number; longitude: number }>} update - Emitted while someone turns the globe.
 */
export class QdGlobe extends QdElement {
  static override styles = [
    ...QdElement.styles,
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
      :host([turnable]) .hold {
        cursor: grab;
        touch-action: none;
      }
      :host([turnable]) .hold:active {
        cursor: grabbing;
      }
      canvas {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: ${c('void')};
      }
      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        font-family: var(--qd-font-family, 'Lato', sans-serif);
      }
      .path {
        fill: none;
        stroke: ${c('rate')};
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .ahead {
        stroke: color-mix(in srgb, ${c('rate')} 72%, white);
        stroke-width: 5;
      }
      .later {
        stroke-width: 2;
        opacity: 0.75;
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
      text {
        fill: ${c('text')};
        font-size: 15px;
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
        fill: ${c('canvas')};
        stroke: ${c('warning-text')};
        stroke-width: 3;
      }
    `,
  ];

  /** Degrees north of the point that faces you. */
  @property({ type: Number }) latitude = 21;

  /** Degrees east of the point that faces you. */
  @property({ type: Number }) longitude = 18;

  /** Turns the picture clockwise, in degrees. */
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

  /** How much of the orbit to draw in front of the craft, in degrees. The first 150 are bright, the rest is thin. */
  @property({ type: Number }) ahead = 300;

  /** How much of the orbit already flown to draw, in degrees. */
  @property({ type: Number }) behind = 0;

  /** Stretches of the path marked by a white line beside it, for example when a ground station can hear you. */
  @property({ converter: json }) windows: Span[] = [];

  /** One stretch to watch, drawn red with a ring where it starts. The photograph has one a full turn ahead, 409 to 441. */
  @property({ converter: json }) flagged?: Span;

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

  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private ready = false;
  private sizes?: ResizeObserver;

  override connectedCallback() {
    super.connectedCallback();
    this.sizes = new ResizeObserver(() => this.measure());
    this.sizes.observe(this);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes?.disconnect();
  }

  private measure() {
    const { width, height } = this.getBoundingClientRect();
    if (!width || !height) return;
    this.wide = Math.round((width / height) * HIGH);
    this.requestUpdate();
  }

  /** Where the globe faces. Following, it leads the craft by 35° of its own orbit, so the path ahead stays in view. */
  private get view() {
    if (!this.follow || this.inclination === undefined) return { latitude: this.latitude, longitude: this.longitude };
    const lead = groundTrack(this.inclination, this.node, this.along + 35);
    return { latitude: lead.latitude * 0.6, longitude: lead.longitude };
  }

  /** Smaller than the box on its narrow side, so a tall phone shows the whole ball. */
  private get radius() {
    return Math.min(RADIUS, this.wide * 0.44);
  }

  protected override firstUpdated() {
    const gl = this.canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
    this.gl = gl;
    this.program = program;
    const picture = new Image();
    picture.crossOrigin = 'anonymous';
    picture.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, picture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      this.ready = true;
      this.setAttribute('ready', '');
      this.paint();
    };
    picture.src = EARTH;
    this.canvas.addEventListener('webglcontextlost', () => (this.gl = null));
  }

  protected override updated(_changed: PropertyValues<this>) {
    this.paint();
  }

  private paint() {
    const { gl, program, canvas } = this;
    if (!gl || !program || !this.ready) return;
    const side = Math.max(1, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1)));
    if (canvas.width !== side) canvas.width = canvas.height = side;
    gl.viewport(0, 0, side, side);
    const at = (name: string) => gl.getUniformLocation(program, name);
    // The shader needs the turn the other way, from the screen to the ground: the transpose, which is what column order gives.
    const { latitude, longitude } = this.view;
    const go = facing(latitude, longitude, this.tilt);
    const [x, y, z] = [go([1, 0, 0]), go([0, 1, 0]), go([0, 0, 1])];
    gl.uniformMatrix3fv(at('turn'), false, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
    gl.uniform3fv(at('sun'), onSphere(this.sunLatitude, this.sunLongitude) as unknown as number[]);
    gl.uniform1f(at('px'), 2 / side);
    const style = getComputedStyle(this);
    const colour = (name: string, spare: string) => rgb(style.getPropertyValue(`--qd-color-${name}`) || spare) as unknown as number[];
    gl.uniform3fv(at('water'), colour('canvas', '#0a1029'));
    gl.uniform3fv(at('shore'), [0.4, 0.45, 0.58]);
    gl.uniform3fv(at('ice'), [0.87, 0.9, 0.97]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** From the ground to the overlay, or nothing when the Earth is in the way. */
  private spot(latitude: number, longitude: number, high = 1): [number, number] | undefined {
    const { latitude: la, longitude: lo } = this.view;
    const [x, y, z] = facing(la, lo, this.tilt)(onSphere(latitude, longitude)).map((v) => v * high) as unknown as [number, number, number];
    const [dx, dy, dz] = [x, y, z - EYE];
    const a = dx * dx + dy * dy + dz * dz;
    const b = 2 * EYE * dz;
    const root = b * b - 4 * a * (EYE * EYE - 1);
    if (root > 0 && (-b - Math.sqrt(root)) / (2 * a) < 0.998) return undefined;
    const k = (F / (EYE - z)) * this.radius;
    return [this.wide / 2 + x * k, HIGH / 2 - y * k];
  }

  /** The orbit between two points along it, as one path with a gap wherever the Earth hides it. */
  private run([from, to]: Span, high = UP): string {
    const { inclination, node } = this;
    if (inclination === undefined) return '';
    const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 1.5));
    let d = '';
    let drawing = false;
    for (let i = 0; i <= steps; i++) {
      const place = groundTrack(inclination, node, this.along + from + ((to - from) * i) / steps);
      const p = this.spot(place.latitude, place.longitude, high);
      d += p ? `${drawing ? 'L' : 'M'}${n(p[0])} ${n(p[1])}` : '';
      drawing = Boolean(p);
    }
    return d;
  }

  private window(span: Span) {
    // A little under the path, with a foot at each end that reaches up to it.
    const line = this.run(span, UP - 0.034);
    const foot = (degrees: number) => {
      const { latitude, longitude } = groundTrack(this.inclination ?? 0, this.node, this.along + degrees);
      const [a, b] = [this.spot(latitude, longitude, UP - 0.034), this.spot(latitude, longitude, UP - 0.012)];
      return a && b ? `M${a.map(n).join(' ')}L${b.map(n).join(' ')}` : '';
    };
    return svg`<path class="window" d="${line}${foot(span[0])}${foot(span[1])}"/>`;
  }

  private craft() {
    if (this.inclination === undefined) return nothing;
    const at = groundTrack(this.inclination, this.node, this.along);
    const p = this.spot(at.latitude, at.longitude, UP);
    if (!p) return nothing;
    return svg`<g class="craft" transform="translate(${n(p[0])} ${n(p[1])})">
      ${this.tag ? svg`<path class="stem" d="M0 -20V-36"/><rect class="tag" x="-15" y="-53" width="30" height="18" rx="2"/><text x="0" y="-39" text-anchor="middle" style="fill:var(--qd-color-canvas,#0a1029);stroke:none;font-size:14px">${this.tag}</text>` : nothing}
      <circle r="19"/><path class="body" d="M0 -10C4.6 -6.4 7.4 0 8 8H-8C-7.4 0 -4.6 -6.4 0 -10Z"/>
    </g>`;
  }

  private from?: { x: number; y: number; latitude: number; longitude: number; k: number };

  private down(event: PointerEvent) {
    if (!this.turnable || event.button !== 0) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    const { latitude, longitude } = this.view;
    const pixels = (this.getBoundingClientRect().height / HIGH) * this.radius;
    // What is under the finger stays under it: the front of the ball is nearer than its edge, so it moves faster.
    this.from = { x: event.clientX, y: event.clientY, latitude, longitude, k: ((180 / Math.PI) * (EYE - 1)) / F / pixels };
  }

  private move(event: PointerEvent) {
    const { from } = this;
    if (from) this.face(from.latitude + (event.clientY - from.y) * from.k, from.longitude - (event.clientX - from.x) * from.k);
  }

  private key(event: KeyboardEvent) {
    const step = { ArrowLeft: [0, -5], ArrowRight: [0, 5], ArrowUp: [5, 0], ArrowDown: [-5, 0] }[event.key];
    if (!step || !this.turnable) return;
    event.preventDefault();
    const { latitude, longitude } = this.view;
    this.face(latitude + step[0]!, longitude + step[1]!);
  }

  private face(latitude: number, longitude: number) {
    this.follow = false;
    this.latitude = Math.min(85, Math.max(-85, latitude));
    this.longitude = ((((longitude + 180) % 360) + 360) % 360) - 180;
    this.emit('update', { latitude: this.latitude, longitude: this.longitude });
  }

  private get said() {
    if (this.inclination === undefined) return 'The Earth';
    const { latitude, longitude } = groundTrack(this.inclination, this.node, this.along);
    const words = (value: number, plus: string, minus: string) => `${Math.abs(value).toFixed(0)} degrees ${value < 0 ? minus : plus}`;
    return `The Earth. The craft is over ${words(latitude, 'north', 'south')}, ${words(longitude, 'east', 'west')}.`;
  }

  protected override render() {
    const { places, flagged } = this;
    const first = flagged && this.inclination !== undefined ? groundTrack(this.inclination, this.node, this.along + flagged[0]) : undefined;
    const start = first && this.spot(first.latitude, first.longitude, UP);
    const bright = Math.min(150, this.ahead);
    return html`<div
      class="hold"
      role="group"
      aria-label=${this.turnable ? 'Globe. The arrow keys turn it.' : 'Globe'}
      tabindex=${this.turnable ? 0 : nothing}
      @pointerdown=${this.down}
      @pointermove=${this.move}
      @pointerup=${() => (this.from = undefined)}
      @pointercancel=${() => (this.from = undefined)}
      @keydown=${this.key}
    >
      <canvas style="width:${((2 * this.radius) / this.wide) * 100}%;aspect-ratio:1"></canvas>
      <svg viewBox="0 0 ${this.wide} ${HIGH}" role="img" aria-label=${this.said}>
        ${svg`
          <path class="path later" d=${this.run([bright, this.ahead])}/>
          <path class="path ahead" d=${this.run([-this.behind, bright])}/>
          ${this.windows.map((span) => this.window(span))}
          ${flagged ? svg`<path class="path flagged" d=${this.run(flagged)}/>` : nothing}
          ${start ? svg`<circle class="start" cx=${n(start[0])} cy=${n(start[1])} r="7"/>` : nothing}
          ${places.map((place) => {
            const p = this.spot(place.latitude, place.longitude, 1.002);
            return p ? svg`<circle class="place" cx=${n(p[0])} cy=${n(p[1])} r="3.6"/><text x=${n(p[0] + 12)} y=${n(p[1] + 5)}>${place.name}</text>` : nothing;
          })}
          ${this.craft()}`}
      </svg>
    </div>`;
  }
}

define('qd-globe', QdGlobe);

declare global {
  interface HTMLElementTagNameMap {
    'qd-globe': QdGlobe;
  }
}
