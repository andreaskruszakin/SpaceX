import type { Moves, Piece } from './craft.ts';
import { HERE, Mesh, type Place } from './mesh.ts';

const VERTEX = `#version 300 es
layout(location=0) in vec3 at;layout(location=1) in vec3 face;layout(location=2) in vec3 kind;
uniform highp mat4 parts[13],view;uniform highp vec4 lens;
out vec3 l,n,p;out float light;flat out int is;
void main(){
  mat4 m=view*parts[int(kind.y)];
  l=at;light=kind.z;is=int(kind.x);
  p=(m*vec4(at,1.)).xyz;n=mat3(m)*face;
  gl_Position=vec4(p.xy*lens.xy,-p.z*lens.z,1.-p.z*lens.w);
}`;

/**
 * Every surface is lit by a small studio worked out here and nowhere stored: a few soft boxes round the craft, a ground and
 * a ceiling. A smooth surface sees them sharp, a rough one sees them blurred.
 */
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 l,n,p;in float light;flat in int is;
uniform vec4 lens,lamps[5],cards[5],stuff[15];uniform vec3 low,high;uniform mat4 view;
out vec4 color;
float hash(vec2 v){v=fract(v*vec2(.1031,.1030));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x*7.13+v.y);}
float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
// A thin line every so many meters, never thinner than a dot of the screen and fainter instead.
float seam(float x,float every,float wide){
  float f=fwidth(x)+1e-5,d=abs(fract(x/every+.5)-.5)*every,w=max(wide,f);
  return (1.-smoothstep(w*.5,w*.5+f,d))*min(1.,wide/f)*smoothstep(.45,.2,f/every);}
vec3 studio(vec3 d,float r){
  vec3 e=mix(low,high,smoothstep(-.35-r,.35+r,d.y));
  float s=.05+r*1.3;
  for(int i=0;i<5;i++){
    vec4 a=lamps[i];vec2 h=cards[i].xy;float z=dot(d,a.xyz);
    if(z>.01){
      vec3 u=normalize(vec3(a.z,0,-a.x)),w=cross(a.xyz,u);
      vec2 g=1.-smoothstep(-s,s,abs(vec2(dot(d,u),dot(d,w)))/z-h);
      vec2 k=h/(h+s*.45);
      e+=a.w*g.x*g.y*k.x*k.y;
    }
  }
  return max(e,0.);}
vec3 soft(vec3 d){
  vec3 e=mix(low,high,d.y*.5+.5);
  for(int i=0;i<5;i++){vec4 a=lamps[i];float k=max(0.,dot(d,a.xyz)*.88+.12);e+=a.w*k*k*cards[i].z;}
  return max(e,0.);}
// Black hexagon tiles: x is how much of this dot is tile and not gap, yz is the middle of the tile it is on.
vec3 hexes(vec2 v,float wide){
  vec2 s=vec2(1,1.7320508)*wide,a=mod(v,s)-s*.5,b=mod(v-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;
  vec2 q=abs(g);float edge=wide*.5-max(q.x,dot(q,vec2(.5,.8660254)));
  float f=fwidth(v.y)+fwidth(v.x);f=min(f,wide);
  return vec3(mix(smoothstep(0.,max(f,.012),edge),.86,smoothstep(.3,.8,f/wide)),v-g);}
// How far round from the side that meets the air the tiles go, in radians, at a height on the ship.
float tiled(float y){
  float d=mix(132.,100.,smoothstep(8.,12.6,y));
  d=mix(d,127.,smoothstep(38.6,40.6,y));d=mix(d,106.,smoothstep(43.2,43.6,y));
  return radians(mix(d,200.,step(49.,y)));}
void main(){
  vec3 N=normalize(n),V=normalize(vec3(-p.xy*lens.w,1.-p.z*lens.w));
  int k=is;float round_=atan(l.x,l.z),shade=light;
  vec2 v=vec2(round_*max(length(l.xz),.5),l.y);
  float tile=0.;vec3 h=vec3(1,0,0);
  if(k==4||k==3){
    v=k==4?vec2(round_*4.5,l.y):vec2(l.x+l.z,l.y);
    h=hexes(v,.27);
    float back=3.14159-abs(k==4?h.y/4.5:3.14);
    tile=k==3||back<tiled(h.z)+.03*(noise(h.yz*1.7)-.5)?1.:0.;
    k=tile>.5?3:2;
  }
  vec4 s=stuff[k];vec3 base=s.rgb;float rough=abs(s.w),metal=s.w<0.?1.:0.,coat=0.;
  if(k==2||k==12){
    // Rolled steel in rings 1.83 m tall. No ring sits quite like the next one, and none is quite round.
    vec2 q=vec2(round_*4.5,l.y);float ring=floor(q.y/1.83),t=hash(vec2(ring,3.));
    float wave=noise(vec2(q.x*.55+t*40.,q.y*.9))-.5,fine=noise(vec2(q.x*2.1,q.y*1.3+t*9.))-.5;
    vec3 up=mat3(view)*vec3(0,1,0);
    N=normalize(N+normalize(cross(up,N)+1e-4)*(wave*.09+fine*.035)+up*((t-.5)*.05+wave*.035));
    rough*=.85+.35*t;base*=.92+.12*t+.06*fine;
    float weld=seam(q.y,1.83,.035)+.6*seam(q.x+ring*4.1,9.42,.03);
    base*=1.-.3*weld;rough+=.25*weld;
    if(is==12||is==4&&(abs(l.y-6.05)<.65||abs(l.y-33.95)<.55)){float c=seam(q.x,.3,.12);base*=1.-.4*c;shade*=1.-.3*c;}
  }else if(k==3){
    // No two tiles are quite alike, which evens out from far away.
    float near=smoothstep(.5,.08,fwidth(l.y)*2.),t=hash(floor(h.yz*37.)+.5)-.5;
    base=mix(vec3(.004),base*(1.+.9*near*t),h.x);rough+=.18*near*t;
    N=normalize(N+(vec3(hash(h.yz*91.),hash(h.zy*57.),.5)-.5)*.05*near);
  }else if(k==5){
    float g=max(seam(v.x,.49,.016),seam(l.y,.585,.016)),f=max(seam(v.x,.0817,.004),seam(l.y,.195,.004));
    base=mix(base*(.9+.25*hash(floor(vec2(v.x/.49,l.y/.585)))),vec3(.09,.095,.11),g*.6+f*.2);coat=1.-g;
  }else if(k==9){
    // A first stage that has flown: gray with soot, cleaner where the tanks were cold, white where the welds are taped.
    float t=noise(vec2(v.x*1.6,l.y*.12))*.6+noise(vec2(v.x*5.,l.y*.5))*.4;
    float dirt=(.45+.5*smoothstep(30.,5.,l.y)+.3*smoothstep(33.,38.,l.y))*smoothstep(.1,.7,t);
    float tape=max(seam(l.y-3.9,5.95,.24),seam(v.x-.9,2.87,.16));
    base*=1.-.72*dirt*(1.-.75*tape);
  }else if(k==0)coat=.35;
  float nv=clamp(dot(N,V),.03,1.);
  vec3 f0=mix(vec3(.04),base,metal),R=reflect(-V,N);
  // The boxes stand a few meters away, not at infinity, so a long tank sees them move as you look up it.
  R=normalize(R+p*lens.y*.22);
  vec4 r=rough*vec4(-1,-.0275,-.572,.022)+vec4(1,.0425,1.04,-.04);
  vec2 ab=vec2(-1.04,1.04)*(min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y)+r.zw;
  vec3 c=base*(1.-metal)*soft(N)+studio(R,rough)*(f0*ab.x+ab.y);
  c+=coat*studio(R,.12)*(.04+.6*pow(1.-nv,5.));
  c*=shade;
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);
}`;

/** Red, green, blue and how rough, for each material in `craft.ts`. A metal has its roughness below zero. */
const STUFF = [
  [0.76, 0.77, 0.79, 0.42], // white paint
  [0.022, 0.024, 0.03, 0.42], // black composite
  [0.6, 0.61, 0.62, -0.26], // stainless steel
  [0.028, 0.03, 0.034, 0.5], // tile
  [0, 0, 0, 0], // a ship's hull is steel or tile, dot by dot
  [0.1, 0.1, 0.125, 0.44], // solar cells, between the gray of the screen and the near black of a photograph
  [0.3, 0.285, 0.28, -0.4], // engine bells and cast titanium
  [0.016, 0.017, 0.022, 0.6], // what is too deep to see
  [0.006, 0.008, 0.016, 0.1], // glass
  [0.66, 0.66, 0.66, 0.5], // white paint that has flown
  [0.4, 0.41, 0.43, -0.4], // bare aluminum
  [0.32, 0.07, 0.05, 0.6], // the red seal under the nose cap
  [0.6, 0.61, 0.62, -0.3], // steel with stiffeners
  [0.72, 0.73, 0.75, 0.5], // a seat's shell
  [0.075, 0.08, 0.098, 0.62], // its padding, and the fins beside the solar cells
].flat();

/** A soft box: the way to it, how bright it is, and half its width and height at one meter, and how much of it a matt surface gets. One below zero takes light away. */
type Lamp = readonly [x: number, y: number, z: number, bright: number, wide: number, high: number, spread: number];
const set = (low: readonly number[], high: readonly number[], lamps: readonly Lamp[]) => ({
  low,
  high,
  lamps: lamps.flatMap(([x, y, z, bright]) => {
    const long = Math.hypot(x, y, z);
    return [x / long, y / long, z / long, bright];
  }),
  cards: lamps.flatMap(([, , , , wide, high, spread]) => [wide, high, spread, 0]),
});
/** Near black all round, a large box at the upper left, and a tall strip behind on each side for the rim. */
const SCREEN = set([0.02, 0.026, 0.05], [0.1, 0.12, 0.18], [
  [-0.66, 0.5, 0.56, 2.1, 0.62, 0.8, 0.64],
  [0.93, 0.12, -0.3, 3.6, 0.16, 2.2, 0.1],
  [-0.95, 0.1, -0.36, 2.4, 0.12, 2.2, 0.1],
  [0.5, -0.1, 0.86, 0.5, 0.35, 1.4, 0.3],
  [0, 0.72, -0.7, 1.1, 1.1, 0.5, 0.3],
]);
/** A light room. Two dark cards at the sides give white paint and steel an edge against a light ground. */
const DAYLIGHT = set([0.42, 0.45, 0.52], [0.72, 0.75, 0.8], [
  [-0.6, 0.55, 0.58, 1.5, 0.7, 0.9, 0.6],
  [0.97, 0.05, -0.1, -0.62, 0.34, 2.4, 0.9],
  [-0.99, 0.05, -0.22, -0.5, 0.16, 2.4, 0.75],
  [0.5, 0, 0.85, 0.25, 0.4, 1.2, 0.3],
  [0.25, 0.1, 0.95, -0.3, 0.12, 2, 0.1],
]);

/** `none` when this browser has no WebGL2, or has just taken the card away. */
export let models: 'ready' | 'none' = 'none';

/** One graphics context draws every model on the page, for the reason `ground.ts` gives: a browser hands out sixteen. */
let canvas: HTMLCanvasElement | undefined;
let gl: WebGL2RenderingContext | null = null;
let program: WebGLProgram;
let room: { width: number; height: number; paper: WebGLFramebuffer } | undefined;
let places: Map<string, WebGLUniformLocation | null>;
let built = new Map<Piece, { shape: WebGLVertexArrayObject; count: number }>();
const watching = new Set<() => void>();

const become = (next: typeof models) => {
  models = next;
  for (const tell of watching) tell();
};

const begin = (surface: HTMLCanvasElement) => {
  gl = surface.getContext('webgl2', { antialias: false, premultipliedAlpha: true });
  if (!gl) return become('none');
  const card = gl;
  room = undefined;
  built = new Map();
  places = new Map();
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
  card.enable(card.DEPTH_TEST);
  card.enable(card.CULL_FACE);
  become('ready');
};

/** Says when models can be drawn and when they can't any more. Returns what stops it. */
export const watchModels = (tell: () => void): (() => void) => {
  watching.add(tell);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      become('none');
    });
    canvas.addEventListener('webglcontextrestored', () => begin(canvas!));
    begin(canvas);
  }
  return () => void watching.delete(tell);
};

const shapeOf = (card: WebGL2RenderingContext, piece: Piece) => {
  let shape = built.get(piece);
  if (!shape) {
    const mesh = new Mesh();
    piece.build(mesh);
    const whole = card.createVertexArray();
    card.bindVertexArray(whole);
    card.bindBuffer(card.ARRAY_BUFFER, card.createBuffer());
    card.bufferData(card.ARRAY_BUFFER, new Float32Array(mesh.points), card.STATIC_DRAW);
    for (const i of [0, 1, 2]) {
      card.enableVertexAttribArray(i);
      card.vertexAttribPointer(i, 3, card.FLOAT, false, 36, i * 12);
    }
    card.bindBuffer(card.ELEMENT_ARRAY_BUFFER, card.createBuffer());
    card.bufferData(card.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.faces), card.STATIC_DRAW);
    shape = { shape: whole, count: mesh.faces.length };
    built.set(piece, shape);
  }
  return shape;
};

/** Four samples a dot, in a buffer of our own that grows to the largest model on the page. */
const paperOf = (card: WebGL2RenderingContext, surface: HTMLCanvasElement, across: number, down: number) => {
  if (!room || room.width < across || room.height < down) {
    const [width, height] = [Math.max(across, room?.width ?? 0), Math.max(down, room?.height ?? 0)];
    [surface.width, surface.height] = [width, height];
    if (room) card.deleteFramebuffer(room.paper);
    const paper = card.createFramebuffer();
    card.bindFramebuffer(card.FRAMEBUFFER, paper);
    const samples = Math.min(4, card.getParameter(card.MAX_SAMPLES) as number);
    for (const [format, spot] of [
      [card.RGBA8, card.COLOR_ATTACHMENT0],
      [card.DEPTH_COMPONENT24, card.DEPTH_ATTACHMENT],
    ] as const) {
      const buffer = card.createRenderbuffer();
      card.bindRenderbuffer(card.RENDERBUFFER, buffer);
      card.renderbufferStorageMultisample(card.RENDERBUFFER, samples, format, width, height);
      card.framebufferRenderbuffer(card.FRAMEBUFFER, spot, card.RENDERBUFFER, buffer);
    }
    room = { width, height, paper };
  }
  return room.paper;
};

export interface View {
  pieces: { piece: Piece; at?: Place }[];
  moves: Moves;
  /** From the craft to the eye: turned, with what is in the middle of the picture at 0. */
  look: (at: Place) => Place;
  /** From meters to the picture: across, up, depth, and how much nearer things grow. */
  lens: readonly number[];
  day: boolean;
}

/** Draws one model into the upper left corner of a canvas and hands that canvas over, to be copied at once. */
export const drawModel = (across: number, down: number, { pieces, moves, look, lens, day }: View): HTMLCanvasElement | undefined => {
  if (models !== 'ready' || !gl || !canvas) return undefined;
  const card = gl;
  const paper = paperOf(card, canvas, across, down);
  const up = canvas.height - down;
  const put = (name: string) => {
    if (!places.has(name)) places.set(name, card.getUniformLocation(program, name));
    return places.get(name)!;
  };
  card.bindFramebuffer(card.FRAMEBUFFER, paper);
  card.viewport(0, up, across, down);
  card.clear(card.COLOR_BUFFER_BIT | card.DEPTH_BUFFER_BIT);
  const { low, high, lamps, cards } = day ? DAYLIGHT : SCREEN;
  card.uniform3fv(put('low'), low);
  card.uniform3fv(put('high'), high);
  card.uniform4fv(put('lamps'), lamps);
  card.uniform4fv(put('cards'), cards);
  card.uniform4fv(put('stuff'), STUFF);
  card.uniform4fv(put('lens'), lens);
  for (const { piece, at = HERE } of pieces) {
    const { shape, count } = shapeOf(card, piece);
    card.bindVertexArray(shape);
    card.uniformMatrix4fv(put('view'), false, look(at));
    card.uniformMatrix4fv(put('parts'), false, [HERE, ...(piece.parts?.(moves) ?? [])].flat());
    card.drawElements(card.TRIANGLES, count, card.UNSIGNED_INT, 0);
  }
  card.bindFramebuffer(card.READ_FRAMEBUFFER, paper);
  card.bindFramebuffer(card.DRAW_FRAMEBUFFER, null);
  card.blitFramebuffer(0, up, across, canvas.height, 0, up, across, canvas.height, card.COLOR_BUFFER_BIT, card.NEAREST);
  return canvas;
};
