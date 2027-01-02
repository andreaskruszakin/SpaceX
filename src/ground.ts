import { EARTH, EARTH_FINE } from './assets.ts';
import { facing, onSphere, type Vec3 } from './flight/geometry.ts';

/** The camera stands 3.6 radii from the middle of the Earth. It is the distance at which our coast lies on the photographed one, from Greenland to Mauritius. */
export const EYE = 3.6;
export const F = Math.sqrt(EYE * EYE - 1);

const VERTEX = `attribute vec2 a;varying vec2 p0;void main(){p0=a;gl_Position=vec4(a,0.,1.);}`;
/** The land in each mode. It fades into the sea on the night side, so by day it is the lighter or the darker of the two. */
const SCREEN = { shore: [0.42, 0.45, 0.49], ice: [0.78, 0.8, 0.81], night: [0.08, 0.1, 0.13], rise: [0.13, 0.13, 0.13] };
const DAYLIGHT = { shore: [0.49, 0.53, 0.56], ice: [0.77, 0.79, 0.81], night: [0.87, 0.89, 0.91], rise: [-0.05, -0.05, -0.05] };

/** An `--spx-color` as three numbers for the shader. */
const rgb = (hex: string): Vec3 => {
  const v = Number.parseInt(hex.trim().replace('#', ''), 16);
  return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
};

/** What the shader is told about the Earth from here: how it is turned, where the sun is, and the colors that go with the color of the sea. */
export const seen = ({ latitude, longitude, tilt, sunLatitude, sunLongitude }: Record<'latitude' | 'longitude' | 'tilt' | 'sunLatitude' | 'sunLongitude', number>, sea: string) => {
  const water = rgb(sea);
  // The shader needs the turn the other way, from the screen to the ground: the transpose, which is what column order gives.
  const go = facing(latitude, longitude, tilt);
  const [x, y, z] = [go([1, 0, 0]), go([0, 1, 0]), go([0, 0, 1])];
  return { turn: [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], sun: onSphere(sunLatitude, sunLongitude), water, ...(water[1] > 0.5 ? DAYLIGHT : SCREEN) };
};

/** The coast is drawn as sharp as the screen, however far the picture of the ground is stretched. */
const FRAGMENT = `#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec2 p0;uniform sampler2D map;uniform mat3 turn;uniform vec3 sun,water,shore,ice,night,rise;uniform vec2 half_,mid,off;uniform float px,level;
float coast(float land){
#ifdef GL_OES_standard_derivatives
  float w=clamp(fwidth(land),.02,.16);
#else
  float w=.16;
#endif
  return smoothstep(.26-w,.26+w,land);
}
const float D=${EYE.toFixed(4)},F=${F.toFixed(5)};
void main(){
  vec2 p=p0*half_+off;
  if(level>.5){
    vec2 at=mid+p;
    if(abs(at.y)>90.){gl_FragColor=vec4(0.);return;}
    float g=texture2D(map,vec2(at.x/360.+.5,.5-at.y/180.)).r;
    gl_FragColor=vec4(mix(water,mix(shore,ice,clamp(g*2.-1.,0.,1.)),coast(g)),1.);
    return;
  }
  float r=length(p),edge=1.-smoothstep(1.-px,1.,r);
  if(edge<=0.){gl_FragColor=vec4(0.);return;}
  vec2 q=p*min(1.,(1.-px*.5)/max(r,.0001))/F;
  float k=1.+dot(q,q),t=(D-sqrt(max(0.,D*D-k*(D*D-1.))))/k;
  vec3 n=vec3(q*t,D-t),w=turn*n;
  vec2 uv=vec2(atan(w.x,w.z)/6.2831853+.5,.5-asin(clamp(w.y,-1.,1.))/3.1415927);
  float land=texture2D(map,uv).r,day=smoothstep(-.04,.1,dot(w,sun));
  float limb=smoothstep(0.,.34,n.z-1./D);
  vec3 lit=mix(night+land*rise,mix(shore,ice,clamp(land*2.-1.,0.,1.)),day)*mix(.86,1.,limb);
  gl_FragColor=vec4(mix(water,lit,coast(land)),1.)*edge;
}`;

/** `none` when there is no graphics card to draw with, or the picture of the ground didn't come. */
export let ground: 'loading' | 'ready' | 'none' = 'loading';
/** Goes up each time the ground looks different from before, so a globe that stands still knows it has to draw itself again. */
export let edition = 0;

/**
 * One graphics context draws the ground for every globe on the page, and each globe copies its own picture out of it. A
 * browser gives a page sixteen and then takes the oldest away, so with one each an app that changes screens all day would
 * cost the globe in view its picture.
 */
let canvas: HTMLCanvasElement | undefined;
let gl: WebGLRenderingContext | null = null;
let program: WebGLProgram;
/** Where each value of the shader goes. Asking the driver again for every picture takes longer than drawing one. */
const places = new Map<string, WebGLUniformLocation | null>();
const globes = new Set<() => void>();

const become = (next: typeof ground) => {
  ground = next;
  edition++;
  for (const tell of globes) tell();
};

/** Whether the finer picture was asked for. Without it the one that is there stays. */
let finer = false;
const load = (card: WebGLRenderingContext, address: string) => {
  const picture = new Image();
  picture.crossOrigin = 'anonymous';
  picture.fetchPriority = address === EARTH ? 'auto' : 'low';
  picture.onload = () => {
    card.bindTexture(card.TEXTURE_2D, card.createTexture());
    card.texImage2D(card.TEXTURE_2D, 0, card.LUMINANCE, card.LUMINANCE, card.UNSIGNED_BYTE, picture);
    card.texParameteri(card.TEXTURE_2D, card.TEXTURE_WRAP_S, card.REPEAT);
    card.texParameteri(card.TEXTURE_2D, card.TEXTURE_WRAP_T, card.CLAMP_TO_EDGE);
    card.texParameteri(card.TEXTURE_2D, card.TEXTURE_MIN_FILTER, card.LINEAR);
    card.texParameteri(card.TEXTURE_2D, card.TEXTURE_MAG_FILTER, card.LINEAR);
    become('ready');
  };
  picture.onerror = () => {
    if (address !== EARTH) return;
    become('none');
    console.warn(`spx-globe draws lines, because the picture of the ground didn't load from ${EARTH}. With Vite 7 or older, add optimizeDeps: { exclude: ['spacex-unofficial-design-system'] } to vite.config.js.`);
  };
  picture.src = address;
};

const begin = (surface: HTMLCanvasElement) => {
  gl = surface.getContext('webgl', { antialias: false, premultipliedAlpha: true });
  if (!gl) return become('none');
  const card = gl;
  card.getExtension('OES_standard_derivatives');
  program = card.createProgram();
  for (const [kind, source] of [
    [card.VERTEX_SHADER, VERTEX],
    [card.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = card.createShader(kind);
    if (!shader) return become('none');
    card.shaderSource(shader, source);
    card.compileShader(shader);
    card.attachShader(program, shader);
  }
  card.linkProgram(program);
  if (!card.getProgramParameter(program, card.LINK_STATUS)) return become('none');
  card.useProgram(program);
  places.clear();
  card.bindBuffer(card.ARRAY_BUFFER, card.createBuffer());
  card.bufferData(card.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), card.STATIC_DRAW);
  card.enableVertexAttribArray(card.getAttribLocation(program, 'a'));
  card.vertexAttribPointer(card.getAttribLocation(program, 'a'), 2, card.FLOAT, false, 0, 0);
  finer = false;
  load(card, EARTH);
};

/** Says when the ground can be drawn and when it can't any more. Returns what stops it. A globe that arrives after the picture failed asks for it again. */
export const watchGround = (tell: () => void): (() => void) => {
  globes.add(tell);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      become('none');
    });
    canvas.addEventListener('webglcontextrestored', () => begin(canvas!));
    begin(canvas);
  } else if (ground === 'none' && gl && !gl.isContextLost()) begin(canvas);
  return () => void globes.delete(tell);
};

/** A ball with a radius of this many dots is worth the finer picture: a globe as high as the window, on a screen with two dots a px. The first picture has 326 of its own for that length. */
const LARGE = 700;

/** Draws one view into the upper left corner of a canvas and hands that canvas over, to be copied at once. */
export const drawGround = (across: number, down: number, view: Record<string, readonly number[]>): HTMLCanvasElement | undefined => {
  if (ground !== 'ready' || !gl || !canvas) return undefined;
  if (!finer && 1 / view.px![0]! > LARGE) {
    finer = true;
    load(gl, EARTH_FINE);
  }
  if (canvas.width < across) canvas.width = across;
  if (canvas.height < down) canvas.height = down;
  gl.viewport(0, canvas.height - down, across, down);
  for (const [name, values] of Object.entries(view)) {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    const at = places.get(name)!;
    if (values.length === 9) gl.uniformMatrix3fv(at, false, values as number[]);
    else gl[`uniform${values.length as 1 | 2 | 3}fv`](at, values as number[]);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return canvas;
};
