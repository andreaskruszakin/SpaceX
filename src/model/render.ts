import type { Moves, Piece } from './craft.ts';
import { HERE, Mesh, type Place, times } from './mesh.ts';
import { CRAFT, DEPTH, GRAIN, OPEN } from './shaders.ts';

/**
 * For each material in `craft.ts`: red, green, blue and how rough, which is below zero for a metal. Then its wear: how often
 * the grain repeats in a meter, how much dirt changes its color and its shine, and how deep the grain is.
 */
const STUFF = [
  [0.76, 0.77, 0.79, 0.42, 0.53, 0.07, 0.25, 0.07], // white paint
  [0.022, 0.024, 0.03, 0.42, 0.53, 0.6, 0.45, 0.16], // black composite
  [0.6, 0.61, 0.62, -0.24, 1.061, 0, 0.35, 0.01], // stainless steel
  [0.028, 0.03, 0.034, 0.5, 0.8, 0, 0.3, 0.1], // tile
  [0, 0, 0, 0, 0, 0, 0, 0], // a ship's hull is steel or tile, dot by dot
  [0.1, 0.1, 0.125, 0.44, 0.5, 0.2, 0.3, 0], // solar cells, between the gray of the screen and the near black of a photograph
  [0.3, 0.285, 0.28, -0.4, 0.8, 0.3, 0.6, 0.1], // engine bells
  [0.016, 0.017, 0.022, 0.6, 0.5, 0.5, 0.2, 0.2], // what is too deep to see
  [0.006, 0.008, 0.016, 0.1, 0.5, 0, 0.2, 0], // glass
  [0.66, 0.66, 0.66, 0.5, 0.261, 0.1, 0.3, 0.08], // white paint that has flown
  [0.4, 0.41, 0.43, -0.4, 0.53, 0.06, 0.4, 0.06], // bare aluminum
  [0.32, 0.07, 0.05, 0.6, 1, 0.3, 0.2, 0.1], // the red seal under the nose cap
  [0.6, 0.61, 0.62, -0.28, 1.061, 0, 0.35, 0.01], // steel with stiffeners
  [0.66, 0.67, 0.69, 0.45, 3, 0.03, 0.3, 0.02], // a seat's shell
  [0.075, 0.08, 0.098, 0.6, 9, 0.25, 0.4, 0.26], // its padding
  [0.76, 0.77, 0.79, 0.42, 0.507, 0.07, 0.25, 0.07], // the skin of the capsule
  [0.76, 0.77, 0.79, 0.42, 0.507, 0.07, 0.25, 0.07], // and of the trunk
  [0.02, 0.021, 0.025, 0.7, 5, 0.2, 0.1, 0.2], // belts
  [0.24, 0.23, 0.225, -0.45, 1, 0.3, 0.4, 0.15], // cast titanium
  [0.075, 0.08, 0.098, 0.5, 0.53, 0.1, 0.2, 0.05], // the fins beside the solar cells
  [0.03, 0.03, 0.034, 0.7, 1, 0, 0.1, 0], // what is between the bars of a docking guide
  [0.76, 0.77, 0.79, 0.5, 1, 0.05, 0.2, 0.02], // the small guides beside them
  [0.15, 0.153, 0.16, 0.5, 2, 0.06, 0.25, 0.03], // the gray ring of a docking port
  [0.05, 0.052, 0.058, 0.6, 0.7, 0.3, 0.3, 0.08], // the modules behind it, which stand in the shade
  [0.3, 0.305, 0.315, 0.62, 1, 0.05, 0.2, 0.01], // the white of the target, which is print and doesn't shine
  [0.021, 0.0215, 0.023, 0.46, 1.3, 0.1, 0.25, 0.02], // the black panel round the displays of the cabin
  [0.058, 0.059, 0.063, 0.5, 1.3, 0.06, 0.2, 0.015], // the gray body its keys sit in
  [0.062, 0.065, 0.073, 0.34, 1.3, 0.05, 0.2, 0.01], // the anodized trays over it
  [0.47, 0.476, 0.488, 0.7, 0.4, 0.03, 0.1, 0], // the white of the walls
  [0.0035, 0.0035, 0.004, 0.85, 1.3, 0, 0.1, 0], // slots, and the matt black stuck on the panel
];
const GUIDES = [20, 21];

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
  [-0.66, 0.5, 0.56, 2.1, 0.62, 0.8, 0.54],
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

/** Out in space and close to a wall: one hard light over the right shoulder, the craft's own lamp beside the camera, and little else. */
const OUTSIDE = set([0.012, 0.013, 0.016], [0.05, 0.052, 0.06], [
  [0.42, 0.5, 0.75, 1.9, 0.5, 0.5, 0.72],
  [-0.1, -0.12, 1, 0.75, 0.5, 0.5, 0.55],
  [-0.9, 0.3, 0.1, 0.5, 0.2, 1.6, 0.2],
  [0.95, 0.1, 0.05, 1.2, 0.2, 1.8, 0.24],
  [0, 0.98, 0.1, 1.1, 1.4, 0.4, 0.3],
]);
/** The same with the day on it, for a white page. */
const OUTSIDE_DAY = set([0.34, 0.35, 0.37], [0.62, 0.63, 0.66], [
  [0.42, 0.5, 0.75, 1.1, 0.5, 0.5, 0.6],
  [-0.1, -0.12, 1, 0.3, 0.5, 0.5, 0.4],
  [-0.9, 0.3, 0.1, -0.35, 0.2, 1.6, 0.4],
  [0.95, 0.1, 0.05, -0.3, 0.2, 1.8, 0.4],
  [0, 0.98, 0.1, 0.3, 1.4, 0.4, 0.3],
]);

/** Inside the cabin: a white floor that throws light up, two lamps in the corners of a dark roof, and the displays ahead. */
const INSIDE = set([0.5, 0.505, 0.52], [0.035, 0.036, 0.04], [
  [-0.55, 0.62, 0.56, 1.3, 0.25, 0.16, 0.42],
  [0.55, 0.62, 0.56, 1.3, 0.25, 0.16, 0.42],
  [0, -0.8, 0.6, 0.35, 1.2, 0.3, 0.4],
  [-0.96, -0.1, 0.25, 0.5, 0.2, 1.2, 0.2],
  [0.96, -0.1, 0.25, 0.5, 0.2, 1.2, 0.2],
]);

/** `quick` while the card still reads the program with the wear in it, and `none` when this browser has no WebGL2, or has just taken the card away. */
export let models: 'none' | 'quick' | 'ready' = 'none';

type Program = { run: WebGLProgram; put: (name: string) => WebGLUniformLocation | null };
type Shape = { shape: WebGLVertexArrayObject; points: number; count: number; coarse: number; open?: WebGLTexture };

/** One graphics context draws every model on the page, for the reason `ground.ts` gives: a browser hands out sixteen. */
let canvas: HTMLCanvasElement | undefined;
let gl: WebGL2RenderingContext | null = null;
/** The one that is there at once and the one with everything on the skin, which takes over as soon as the card has read it. */
let quick: Program;
let whole: Program;
let depth: Program;
let gather: Program;
let paint: Program;
let grain: WebGLTexture;
let shadow: Film;
let room: { width: number; height: number; paper: WebGLFramebuffer } | undefined;
let built = new Map<Piece, Shape>();
const watching = new Set<() => void>();

/** Tells one model a frame. Told at once, twenty of them would hold a page without a graphics card for more than a second. */
const become = (next: typeof models) => {
  models = next;
  const left = [...watching];
  const tell = () => {
    left.shift()?.();
    if (left.length) requestAnimationFrame(tell);
  };
  tell();
};

const programOf = (card: WebGL2RenderingContext, sources: readonly [string, string], first = ''): Program => {
  const run = card.createProgram();
  sources.forEach((source, i) => {
    const shader = card.createShader(i ? card.FRAGMENT_SHADER : card.VERTEX_SHADER)!;
    card.shaderSource(shader, `#version 300 es\n${first}${source}`);
    card.compileShader(shader);
    card.attachShader(run, shader);
  });
  card.linkProgram(run);
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    run,
    put(name) {
      if (!places.has(name)) places.set(name, card.getUniformLocation(run, name));
      return places.get(name)!;
    },
  };
};

/** A picture the card keeps for itself: how far away things are, how open the corners of a craft are, or the grain. */
interface Film {
  texture: WebGLTexture;
  paper: WebGLFramebuffer;
}
const filmOf = (card: WebGL2RenderingContext, width: number, height: number, kind: 'depth' | 'open' | 'grain'): Film => {
  const [texture, paper] = [card.createTexture(), card.createFramebuffer()];
  const deep = kind === 'depth';
  card.bindTexture(card.TEXTURE_2D, texture);
  card.texStorage2D(card.TEXTURE_2D, kind === 'grain' ? 10 : 1, deep ? card.DEPTH_COMPONENT24 : kind === 'open' ? card.R8 : card.RGBA8, width, height);
  if (deep) card.texParameteri(card.TEXTURE_2D, card.TEXTURE_COMPARE_MODE, card.COMPARE_REF_TO_TEXTURE);
  card.texParameteri(card.TEXTURE_2D, card.TEXTURE_MIN_FILTER, deep ? card.LINEAR : kind === 'grain' ? card.LINEAR_MIPMAP_LINEAR : card.NEAREST);
  if (kind !== 'grain') {
    for (const way of [card.TEXTURE_WRAP_S, card.TEXTURE_WRAP_T]) card.texParameteri(card.TEXTURE_2D, way, card.CLAMP_TO_EDGE);
  }
  card.bindFramebuffer(card.FRAMEBUFFER, paper);
  card.framebufferTexture2D(card.FRAMEBUFFER, deep ? card.DEPTH_ATTACHMENT : card.COLOR_ATTACHMENT0, card.TEXTURE_2D, texture, 0);
  card.viewport(0, 0, width, height);
  return { texture, paper };
};

const begin = (surface: HTMLCanvasElement) => {
  gl = surface.getContext('webgl2', { antialias: false, premultipliedAlpha: true });
  if (!gl) return become('none');
  const card = gl;
  room = undefined;
  built = new Map();
  card.enable(card.DEPTH_TEST);
  card.enable(card.CULL_FACE);
  quick = programOf(card, CRAFT);
  become('quick');
  // Asking whether the card is done makes nobody wait. Asking for the result would, so a browser that can't say gets its first picture before the rest.
  const parallel = card.getExtension('KHR_parallel_shader_compile');
  const read = () => {
    if (card !== gl || card.isContextLost()) return;
    [whole, depth, gather, paint] = [programOf(card, CRAFT, '#define FINE\n'), programOf(card, DEPTH), programOf(card, OPEN), programOf(card, GRAIN)];
    wait();
  };
  const wait = () => {
    if (card !== gl || card.isContextLost()) return;
    if (parallel && ![whole, depth, gather, paint].every(({ run }) => card.getProgramParameter(run, parallel.COMPLETION_STATUS_KHR))) setTimeout(wait, 15);
    else refine(card);
  };
  if (parallel) read();
  else setTimeout(read, 100);
};

/** The card has read everything: it paints the grain once, and from here on the whole program draws. A card that can't run it stays with the quick one. */
const refine = (card: WebGL2RenderingContext) => {
  if (!card.getProgramParameter(whole.run, card.LINK_STATUS)) whole = quick;
  const film = filmOf(card, 512, 512, 'grain');
  grain = film.texture;
  card.useProgram(paint.run);
  card.drawArrays(card.TRIANGLES, 0, 3);
  card.generateMipmap(card.TEXTURE_2D);
  card.deleteFramebuffer(film.paper);
  shadow = filmOf(card, 512, 1024, 'depth');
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

/** Where every part of a craft stands. */
const partsOf = (piece: Piece, moves: Moves, at: Place) => [HERE, ...(piece.parts?.(moves) ?? [])].flatMap((part) => times(at, part));

/**
 * Looks at a craft with all its parts folded out from 32 sides, and keeps how open each of its corners is. That is where the
 * dark in a scoop, under a flap and between the engines comes from. It happens once, on the card, after the first picture.
 */
const openOf = (card: WebGL2RenderingContext, piece: Piece, { shape, points, count, coarse }: Shape): WebGLTexture => {
  const parts = partsOf(piece, { nose: 1, legs: 1, fins: 1, flaps: 1 }, HERE);
  card.activeTexture(card.TEXTURE0);
  card.bindVertexArray(shape);
  const sides = filmOf(card, 1024, 1024, 'depth');
  card.clear(card.DEPTH_BUFFER_BIT);
  card.useProgram(depth.run);
  card.uniformMatrix4fv(depth.put('parts'), false, parts);
  card.uniform3fv(depth.put('box'), piece.box);
  for (let i = 0; i < 32; i++) {
    card.viewport((i & 7) * 128, (i >> 3) * 256, 128, 256);
    card.uniform1i(depth.put('side'), i);
    card.drawElements(card.TRIANGLES, coarse, card.UNSIGNED_INT, count * 4);
  }
  const open = filmOf(card, 512, 256, 'open');
  card.useProgram(gather.run);
  card.bindTexture(card.TEXTURE_2D, sides.texture);
  card.uniformMatrix4fv(gather.put('parts'), false, parts);
  card.uniform3fv(gather.put('box'), piece.box);
  card.drawArrays(card.POINTS, 0, points);
  card.deleteTexture(sides.texture);
  for (const { paper } of [sides, open]) card.deleteFramebuffer(paper);
  return open.texture;
};

const shapeOf = (card: WebGL2RenderingContext, piece: Piece) => {
  let shape = built.get(piece);
  if (!shape) {
    const mesh = new Mesh();
    piece.build(mesh);
    const own = card.createVertexArray();
    card.bindVertexArray(own);
    card.bindBuffer(card.ARRAY_BUFFER, card.createBuffer());
    card.bufferData(card.ARRAY_BUFFER, new Float32Array(mesh.points), card.STATIC_DRAW);
    [3, 3, 2, 2].forEach((size, i) => {
      card.enableVertexAttribArray(i);
      card.vertexAttribPointer(i, size, card.FLOAT, false, 40, [0, 12, 24, 32][i]!);
    });
    card.bindBuffer(card.ELEMENT_ARRAY_BUFFER, card.createBuffer());
    card.bufferData(card.ELEMENT_ARRAY_BUFFER, new Uint32Array([...mesh.faces, ...mesh.coarse]), card.STATIC_DRAW);
    shape = { shape: own, points: mesh.points.length / 10, count: mesh.faces.length, coarse: mesh.coarse.length };
    built.set(piece, shape);
  }
  if (models === 'ready') shape.open ??= openOf(card, piece, shape);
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
  look: Place;
  /** From meters to the picture: across, up, depth, and how much nearer things grow. */
  lens: readonly number[];
  day: boolean;
  /** Lit from inside the cabin, with the eye in it: for each of its three displays where its middle is as the eye sees it, and how bright it is. */
  inside?: readonly number[];
  /** What the light has to be sharp in: half as wide, the lowest and the highest point. It is all of it when nothing is said. */
  box?: Piece['box'];
  /** From how many meters off things fade, and how much each meter. */
  fade?: readonly [from: number, rate: number];
  /** The color the guides of a docking port are marked in: red, green and blue from 0 to 1. */
  marked?: readonly number[];
}

/** Draws one model into the upper left corner of a canvas and hands that canvas over, to be copied at once. */
export const drawModel = (across: number, down: number, { pieces, moves, look, lens, day, inside, box, fade, marked }: View): HTMLCanvasElement | undefined => {
  if (models === 'none' || !gl || !canvas) return undefined;
  const card = gl;
  const all = pieces.map(({ piece, at = HERE }) => ({ ...shapeOf(card, piece), parts: partsOf(piece, moves, at) }));
  const [wide, low, high] = box ?? [0, 1, 2].map((i) => (i === 1 ? Math.min : Math.max)(...pieces.map(({ piece, at = HERE }) => piece.box[i]! + (i ? at[13]! : 0))));
  const studio = inside ? INSIDE : fade ? (day ? OUTSIDE_DAY : OUTSIDE) : day ? DAYLIGHT : SCREEN;
  // The lights stay where they are when the craft turns, so seen from the craft they go round it.
  const key = [0, 4, 8].map((i) => look[i]! * studio.lamps[0]! + look[i + 1]! * studio.lamps[1]! + look[i + 2]! * studio.lamps[2]!);
  const draw = ({ run, put }: Program, rough: boolean) => {
    card.useProgram(run);
    card.uniform3f(put('box'), wide!, low!, high!);
    card.uniform3fv(put('key'), key);
    for (const { shape, count, coarse, open = null, parts } of all) {
      card.bindVertexArray(shape);
      card.bindTexture(card.TEXTURE_2D, open);
      card.uniformMatrix4fv(put('parts'), false, parts);
      card.drawElements(card.TRIANGLES, rough ? coarse : count, card.UNSIGNED_INT, rough ? count * 4 : 0);
    }
  };
  const fine = models === 'ready';
  const main = fine ? whole : quick;
  card.activeTexture(card.TEXTURE2);
  if (fine) {
    card.bindFramebuffer(card.FRAMEBUFFER, shadow.paper);
    card.viewport(0, 0, 512, 1024);
    card.clear(card.DEPTH_BUFFER_BIT);
    card.useProgram(depth.run);
    card.uniform1i(depth.put('side'), -1);
    draw(depth, true);
  }
  const paper = paperOf(card, canvas, across, down);
  const up = canvas.height - down;
  card.bindFramebuffer(card.FRAMEBUFFER, paper);
  card.viewport(0, up, across, down);
  // The buffer is as large as the largest picture so far, and only the part this one uses is wiped.
  card.enable(card.SCISSOR_TEST);
  card.scissor(0, up, across, down);
  card.clear(card.COLOR_BUFFER_BIT | card.DEPTH_BUFFER_BIT);
  card.disable(card.SCISSOR_TEST);
  if (fine)
    [grain, shadow.texture].forEach((texture, i) => {
      card.activeTexture(card.TEXTURE0 + i);
      card.bindTexture(card.TEXTURE_2D, texture);
    });
  card.activeTexture(card.TEXTURE2);
  card.useProgram(main.run);
  ['grain', 'dark', 'open'].forEach((name, i) => card.uniform1i(main.put(name), i));
  card.uniform4fv(main.put('stuff'), STUFF.flatMap((one, i) => (marked && GUIDES.includes(i) ? [...marked.map((part) => part ** 2.2 * (i === 20 ? 0.4 : 1)), one[3]!] : one.slice(0, 4))));
  card.uniform4fv(main.put('wear'), STUFF.flatMap((one) => one.slice(4)));
  card.uniform3fv(main.put('low'), studio.low);
  card.uniform3fv(main.put('high'), studio.high);
  card.uniform4fv(main.put('lamps'), studio.lamps);
  card.uniform4fv(main.put('cards'), studio.cards);
  card.uniform4fv(main.put('lens'), lens);
  // Near a craft the boxes that light it stand a few meters off. From inside a scene they are all far away.
  card.uniform3f(main.put('air'), fade || inside ? 0 : lens[1]! * 0.22, ...(fade ?? [0, 0]));
  card.uniform4fv(main.put('glow'), inside ?? new Float32Array(12));
  card.uniformMatrix4fv(main.put('view'), false, look);
  draw(main, false);
  card.bindFramebuffer(card.READ_FRAMEBUFFER, paper);
  card.bindFramebuffer(card.DRAW_FRAMEBUFFER, null);
  card.blitFramebuffer(0, up, across, canvas.height, 0, up, across, canvas.height, card.COLOR_BUFFER_BIT, card.NEAREST);
  return canvas;
};
