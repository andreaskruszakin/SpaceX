import type { ModelName, Payload } from '../components/model.ts';
import type { Vec3 } from '../flight/geometry.ts';
import { all, type Flat, HERE, Mesh, move, type Place, reach, size, TAU, times, turn } from './mesh.ts';

/** What a surface is made of. `render.ts` has its color, its shine and its wear, in this order. */
export const [WHITE, BLACK, STEEL, TILE, HULL, CELLS, BELL, DARK, GLASS, SOOT, GREY, SEAL, STRINGERS, SHELL, PAD, COCKPIT, TRUNKS, BELT, CAST, FIN, GUIDE, TAB, MATT, SHADE, PRINT, PANEL, BODY, RAIL, WALL, HOLE] = Array.from({ length: 30 }, (_, i) => i) as [
  number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number,
];

export const DEGREE = TAU / 360;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const step = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** A smooth line through points of [x, y], with no bump between them. It keeps its last answer, since a ring asks for one height all the way round. */
const curve = (points: Flat) => {
  const slope = points.map((_, i) => {
    const [a, b, c] = [points[i - 1], points[i]!, points[i + 1]];
    const [p, q] = [a && (b[1] - a[1]) / (b[0] - a[0]), c && (c[1] - b[1]) / (c[0] - b[0])];
    return p === undefined ? q! : q === undefined ? p : p * q > 0 ? (2 * p * q) / (p + q) : 0;
  });
  let [was, is] = [NaN, 0];
  return (x: number) => {
    if (x === was) return is;
    let i = 0;
    while (i < points.length - 2 && x > points[i + 1]![0]) i++;
    const [[ax, ay], [bx, by]] = [points[i]!, points[i + 1]!];
    const wide = bx - ax;
    const t = Math.min(1, Math.max(0, (x - ax) / wide));
    was = x;
    return (is = ay + t * (slope[i]! * wide + t * (3 * (by - ay) - wide * (2 * slope[i]! + slope[i + 1]!) + t * (wide * (slope[i]! + slope[i + 1]!) - 2 * (by - ay)))));
  };
};

/** The radius of a craft at an angle in degrees and a height. */
type Wall = (angle: number, y: number) => number;
const on = (r: number, angle: number, y: number): Vec3 => [r * Math.sin(angle * DEGREE), y, r * Math.cos(angle * DEGREE)];

/** An oval or, with `square`, a rounded rectangle lying on a wall. `hole` leaves only its rim. Its middle is at `angle` and `y`, its sizes are meters. */
const patch = (mesh: Mesh, wall: Wall, angle: number, y: number, wide: number, high: number, { lean = 0, square = 2, hole = 0, lift = 0.012 } = {}) =>
  mesh.skin(square > 2 ? 64 : 20, 2, (a, b) => {
    const [c, s] = [Math.cos(-a * TAU), Math.sin(-a * TAU)];
    const far = mix(Math.max(hole, 5e-4), 1, b) / (Math.abs(c) ** square + Math.abs(s) ** square) ** (1 / square);
    const [x, up] = [(c * far * wide) / 2, (s * far * high) / 2];
    const [px, py] = [x * Math.cos(lean * DEGREE) - up * Math.sin(lean * DEGREE), y + x * Math.sin(lean * DEGREE) + up * Math.cos(lean * DEGREE)];
    const at = angle + px / wall(angle, y) / DEGREE;
    return on(wall(at, py) + lift, at, py);
  });

/** A flat oval set into a wall: a window, a sensor, the mouth of a small thruster. */
const port = (mesh: Mesh, wall: Wall, angle: number, y: number, wide: number, high: number, lean = 0, lift = 0.008) => {
  const slope = Math.atan((wall(angle, y + 0.1) - wall(angle, y - 0.1)) / 0.2);
  mesh.in(all(turn(1, angle * DEGREE), move(0, y, wall(angle, y) + lift), turn(0, slope), turn(2, lean * DEGREE)), () =>
    mesh.slab(Array.from({ length: 24 }, (_, i) => [(wide / 2) * Math.cos((i / 24) * TAU), (high / 2) * Math.sin((i / 24) * TAU)] as const), 0.05, 0.02),
  );
};

/** An engine bell with its opening at y 0. It is dark inside, and the lip catches the light. */
const bell = (mesh: Mesh, exit: number, high: number, throat: number, steps = 24) => {
  const line = Array.from({ length: 9 }, (_, i) => [throat + (exit - throat) * Math.sqrt(1 - (i / 8) ** 1.25), (i / 8) * high] as const);
  const skin = 0.022 * exit;
  mesh.material = GREY;
  mesh.lathe([[exit - skin, skin], [exit - skin / 2, 0], [exit, skin]], steps);
  mesh.material = BELL;
  mesh.lathe([[0, high * 0.96], ...line.map(([r, y]) => [r - skin, Math.max(skin, y)] as const).reverse(), ...line.map(([r, y]) => [r, Math.max(skin, y)] as const)], steps);
};

/** How far each part that moves has gone, 0 to 1. */
export interface Moves {
  nose: number;
  legs: number;
  fins: number;
  flaps: number;
}

/** A thing that gets drawn once and then only moves: its triangles, and where its parts are. */
export interface Piece {
  /** What it all fits into with every part folded out: half its width, its lowest and its highest point. */
  box: readonly [wide: number, low: number, high: number];
  build: (mesh: Mesh) => void;
  /** Where part 1, 2 and so on have gone. Part 0 stays. */
  parts?: (moves: Moves) => Place[];
}

/** Turns something round a hinge that lies across the craft, `out` meters from the middle on the side at `angle`. */
const hinge = (angle: number, out: number, y: number, open: number) => all(turn(1, angle * DEGREE), move(0, y, out), turn(0, open), move(0, -y, -out), turn(1, -angle * DEGREE));
const quarters = [45, 135, 225, 315];

/* ---------------------------------------------------------------- Dragon */

const TRUNK = 1.885;
const RIM = 7.09;
const wallOf = curve([[3.5, 1.9], [3.72, 1.86], [5.3, 1.49], [5.9, 1.37], [6.3, 1.295], [6.5, 1.228], [6.7, 1.16], [7.09, 1.04]]);
const bulge = curve([[3.72, 0.075], [4.1, 0.185], [4.3, 0.25], [4.6, 0.366], [4.9, 0.44], [5.3, 0.425], [5.7, 0.335], [6.1, 0.235], [6.3, 0.17], [6.5, 0.105], [6.7, 0.045], [7.09, 0]]);
/** The capsule: a cone, four bulges for the escape engines in two pairs, and in each a scoop the engines fire out of. */
const capsule: Wall = (angle, y) => {
  const away = Math.abs(Math.abs(Math.abs((((angle % 360) + 540) % 360) - 180) - 90) - 32);
  const up = Math.max(0, (y - 3.72) / 3);
  const wide = mix(28, 5, up);
  // Below 4.7 m the scoop widens toward the base, above it closes in an arch. 1 is its edge.
  const scoop = y > 4.7 ? Math.hypot(away / 20, (y - 4.7) / 0.42) : away / (20 + 3 * (4.7 - y));
  return wallOf(y) + bulge(y) * (1 - step(wide - 3, wide + 6, away)) - 0.42 * step(3.72, 4.7, y) * (1 - step(0.58, 1.06, scoop));
};
/** The square of the nose's radius, which is close to a straight line, so its round tip needs no special case. */
const capSquared = curve([[7.1, 1.071], [7.3, 0.927], [7.5, 0.752], [7.7, 0.543], [7.85, 0.381], [7.95, 0.254], [8.05, 0.102], [8.1, 0]]);
const nose = Array.from({ length: 25 }, (_, i) => {
  const y = 8.1 - (1 - i / 24) ** 2;
  return [Math.sqrt(capSquared(y)), y] as const;
});

const dragon = (trunk: boolean): Piece => ({
  box: [2.6, 0, 9.1],
  build(mesh) {
    mesh.material = COCKPIT;
    // Rows stand closer together where the scoops end.
    const row = (b: number) => 3.76 + (RIM - 3.76) * (b < 0.62 ? b * (0.42 / 0.62) : 0.42 + (b - 0.62) * (0.58 / 0.38));
    mesh.skin(256, 72, (a, b) => on(capsule(a * 360 + 180, row(b)), a * 360 + 180, row(b)), (a, b) => [(a + 0.5) * TAU * TRUNK, row(b)]);
    mesh.material = GREY;
    mesh.lathe([[1.82, 3.6], [1.905, 3.64], [1.928, 3.685], [1.92, 3.77], [1.86, 3.78]], 96);
    mesh.material = DARK;
    mesh.lathe([[1.8, 3.4], [1.892, 3.45], [1.892, 3.62], [1.8, 3.64]], 64);
    mesh.lathe([[0, 3.44], [0.9, 3.46], [1.6, 3.52], [1.82, 3.6]], 64);
    // The windows, the small thrusters and the two sensors on each side.
    const cone: Wall = (_, y) => wallOf(y);
    for (const side of [-1, 1]) {
      mesh.material = GLASS;
      port(mesh, cone, side * 35, 5.7, 0.3, 0.54);
      mesh.material = DARK;
      for (const back of [0, 180]) for (const [angle, y, lean] of [[33, 5.05, 48], [33.5, 4.8, -42], [35, 4.5, 8]] as const) port(mesh, cone, back + side * angle, y, 0.13, 0.25, (back ? 1 : -1) * side * lean, 0.03);
      for (const angle of [82, 98]) port(mesh, cone, side * angle, 6.84, 0.13, 0.21);
    }
    // What the nose cap covers: a deck, the docking ring and the four thrusters round it.
    mesh.material = SEAL;
    mesh.lathe([[1.025, 7.06], [1.025, 7.1], [1.02, 7.105], [0.98, 7.1]], 64);
    mesh.material = WHITE;
    mesh.lathe([[0.985, 7.1], [0.98, 7.06], [0.72, 7.06]], 64);
    mesh.material = GREY;
    mesh.lathe([[0.72, 7.06], [0.72, 7.26], [0.68, 7.3], [0.6, 7.3], [0.58, 7.24], [0.58, 6.9]], 64);
    mesh.round(3, 0, () => mesh.in(all(move(0, 7.32, 0.53), turn(0, -0.5)), () => mesh.slab([[-0.2, -0.05], [0.2, -0.05], [0.11, 0.2], [-0.11, 0.2]], 0.04, 0.01)));
    mesh.lathe([[0.4, 6.92], [0.36, 6.98], [0, 7.02]], 48);
    mesh.material = DARK;
    mesh.lathe([[0.58, 6.92], [0.4, 6.92]], 48);
    for (const angle of [60, 120, 240, 300]) mesh.in(move(...on(0.86, angle, 7.064)), () => mesh.lathe([[0.115, 0], [0, 0]], 20));
    // The cap itself, which has an inside.
    mesh.part = 1;
    mesh.material = WHITE;
    mesh.lathe([...nose.map(([r, y]) => [Math.max(0, r - 0.035), Math.min(y, 8.06)] as const).reverse(), ...nose], 96);
    mesh.material = DARK;
    mesh.lathe([[0, 7.6], [0.56, 7.6]], 40);
    mesh.material = GREY;
    mesh.lathe([[0.56, 7.6], [0.6, 7.56], [0.66, 7.6], [0.74, 7.61]], 40);
    for (const x of [-0.14, 0.14]) mesh.in(move(x, 7.12, -0.94), () => mesh.box(0.09, 0.34, 0.1));
    mesh.part = 0;
    if (!trunk) return;
    mesh.material = TRUNKS;
    mesh.lathe([[TRUNK, 0], [TRUNK, 3.49], [TRUNK - 0.03, 3.52], [1.7, 3.52]], 64, -TAU / 2, 14.2 * DEGREE);
    mesh.material = CELLS;
    mesh.lathe([[TRUNK, 0], [TRUNK, 3.49], [TRUNK - 0.03, 3.52], [1.7, 3.52]], 64, 14.2 * DEGREE, TAU / 2);
    mesh.material = DARK;
    mesh.lathe([[0, 3.2], [1.8, 3.2]], 40);
    mesh.material = GREY;
    mesh.lathe([[1.8, 3.2], [1.8, 0], [TRUNK, 0]], 64);
    const plain: Wall = () => TRUNK;
    mesh.material = DARK;
    for (const angle of [-47, 43, 133, 227]) patch(mesh, plain, angle, 0.2, 0.26, 0.13, { square: 9 });
    patch(mesh, plain, -6, 1.75, 0.03, 3.46, { square: 200 });
    // The picture on the screen has the left fin a hand higher than the right one, and that is the only source there is.
    for (const [angle, up] of [[0, 0], [90, -0.1], [180, 0], [270, 0.05]] as const)
      mesh.in(turn(1, (angle - 90) * DEGREE), () => {
        mesh.material = angle === 90 ? FIN : WHITE;
        mesh.slab([[1.8, 0.03], [2.568, 0.03], [2.562, 1.44 + up], [2.515, 1.66 + up], [1.88, 2.88 + up], [1.8, 2.88 + up]], 0.12, 0.03, angle === 180 ? FIN : mesh.material);
      });
    // The claw carries the lines from the trunk to the capsule.
    mesh.material = WHITE;
    mesh.in(turn(1, (23.6 - 90) * DEGREE), () => mesh.slab([[1.7, 3.3], [1.99, 3.3], [2.08, 3.42], [2.09, 3.72], [1.93, 4.34], [1.7, 4.34]], 0.37, 0.1));
  },
  parts: ({ nose: open }) => [hinge(180, 1.1, 7.12, open * 2)],
});

/* -------------------------------------------------------------- Falcon 9 */

const F9 = 1.83;
const BAND = 39.6;
const STAGE = 47;
const TOP = 56.8;
const LEG = { hinge: 1.6, out: 1.9, long: 8.5 };
const finOutline: Flat = [[-0.72, -2.15], [0.72, -2.15], [0.72, -0.6], [0.24, 0], [-0.24, 0], [-0.72, -0.6]];
const fairing = curve([[56.8, F9], [57.1, 1.86], [58.7, 2.6], [64.6, 2.6], [66.4, 2.34], [68, 1.8], [69.1, 1.15], [69.75, 0.52], [70, 0]]);

const falcon = (payload: Payload): Piece => ({
  box: [9.6, -2.7, payload === 'none' ? STAGE : 70],
  build(mesh) {
    mesh.material = BELL;
    mesh.in(move(0, 0), () => bell(mesh, 0.46, 1.25, 0.14));
    mesh.round(8, 22.5, () => mesh.in(move(0, 0, 1.27), () => bell(mesh, 0.46, 1.25, 0.14)));
    mesh.material = BLACK;
    mesh.round(8, 0, () => mesh.in(move(0, 1.22, 1.16), () => mesh.box(0.09, 0.16, 1.24)));
    mesh.lathe([[0.62, 1.14], [0.72, 1.14], [0.72, 1.26]], 40);
    mesh.lathe([[0, 1.25], [1.5, 1.25], [1.78, 1.25], [1.86, 1.32], [1.86, 3.8], [F9, 3.84]], 64);
    mesh.material = SOOT;
    mesh.lathe([[F9, 3.84], [F9, BAND]], 64);
    mesh.material = BLACK;
    mesh.lathe([[F9, BAND], [F9 + 0.015, BAND + 0.05], [F9 + 0.015, STAGE - 0.05], [F9, STAGE]], 64);
    // The first stage by itself, the way it lands: an open ring that you can look down into, onto the dome of the tank.
    if (payload === 'none') {
      mesh.lathe([[F9, STAGE], [F9 - 0.07, STAGE], [F9 - 0.07, BAND + 0.3]], 64);
      mesh.material = GREY;
      mesh.lathe(Array.from({ length: 13 }, (_, i) => [(F9 - 0.07) * Math.cos((i / 12) * (TAU / 4)), BAND + 0.3 + 1.1 * Math.sin((i / 12) * (TAU / 4))] as const), 64);
    }
    // The black channel that carries lines up the side.
    mesh.material = DARK;
    mesh.in(move(0, 21.5, F9), () => mesh.box(0.42, 41, 0.3, 0.08));
    mesh.material = WHITE;
    if (payload !== 'none') {
      mesh.lathe([[F9, STAGE], [F9, TOP]], 64);
      mesh.in(move(0, 52, F9), () => mesh.box(0.26, 9.2, 0.16, 0.05));
    }
    if (payload === 'fairing') {
      const rows = Array.from({ length: 41 }, (_, i) => TOP + 13.2 * (1 - (1 - i / 40) ** 1.5));
      mesh.lathe(rows.map((y) => [fairing(y), y] as const), 64);
      // The two halves meet in a line that runs over the top.
      mesh.material = GREY;
      for (const angle of [90, 270])
        mesh.skin(1, 40, (a, b) => {
          const y = TOP + 13.2 * (1 - (1 - Math.min(1, Math.max(0, b))) ** 1.5);
          return [Math.sign(180 - angle) * (fairing(y) + 0.012), y, Math.sign(angle - 180) * (a - 0.5) * 0.07];
        });
    }
    for (const angle of [90, 270]) {
      mesh.material = payload === 'none' ? BLACK : WHITE;
      mesh.in(times(turn(1, angle * DEGREE), all(move(0, STAGE + (payload === 'none' ? -0.95 : 0.35), F9), size(0.22, 0.75, 0.16))), () => mesh.lathe([[0, -1], [0.6, -0.8], [1, 0], [0.7, 0.7], [0, 1]], 16));
    }
    quarters.forEach((angle, i) =>
      mesh.in(turn(1, angle * DEGREE), () => {
        // A leg lies along the tank like a long shell, and it keeps the paint behind it clean.
        const outline = (b: number) => 0.98 * Math.sqrt(Math.max(0, 1 - Math.max(0, (b - 0.9) / 0.1) ** 2)) * mix(1, 0.42, Math.min(1, b / 0.9));
        const shell = (a: number, b: number, high: number, low: number): Vec3 => {
          const x = outline(Math.min(1, b)) * (2 * a - 1);
          return on(mix(high, low, (2 * a - 1) ** 4), x / F9 / DEGREE, LEG.hinge + 0.05 + b * LEG.long);
        };
        mesh.material = WHITE;
        mesh.skin(8, 16, (a, b) => shell(a, b, F9 + 0.035, F9 + 0.035));
        mesh.part = 1 + i;
        mesh.material = BLACK;
        mesh.skin(10, 20, (a, b) => shell(a, b, F9 + 0.36 - 0.1 * b, F9 + 0.06));
        mesh.material = WHITE;
        mesh.skin(10, 20, (a, b) => shell(1 - a, b, F9 + 0.12, F9 + 0.05));
        mesh.part = 5 + i;
        mesh.material = GREY;
        mesh.at = HERE;
        mesh.lathe([[0.16, 0], [0.16, 0.55], [0.11, 0.56], [0.11, 1]], 14);
        mesh.at = turn(1, angle * DEGREE);
        mesh.part = 9 + i;
        mesh.material = CAST;
        mesh.in(move(0, BAND + 0.95, F9 + 0.22), () => {
          mesh.lattice(finOutline, 0.26, 0.02, 0.2).frame(finOutline, 0.045, 0.22);
        });
        mesh.part = 0;
        mesh.material = BLACK;
        mesh.in(move(0, BAND + 1, F9 + 0.08), () => mesh.box(0.62, 0.5, 0.34, 0.06));
      }),
    );
  },
  parts({ legs, fins }) {
    const open = (legs * TAU) / 3;
    return [
      ...quarters.map((angle) => hinge(angle, LEG.out, LEG.hinge, open)),
      ...quarters.map((angle) => {
        const foot = LEG.long * 0.8;
        const [y, out] = [LEG.hinge + foot * Math.cos(open), LEG.out + foot * Math.sin(open)];
        return times(turn(1, angle * DEGREE), reach([0, 6.3, F9 + 0.02], [0, y, out + 0.06]));
      }),
      ...quarters.map((angle) => hinge(angle, F9 + 0.22, BAND + 0.95, (-fins * TAU) / 4)),
    ];
  },
});

/* ----------------------------------------------------------- Super Heavy */

const R = 4.5;
const LATTICE = 68.9;
const bigFin: Flat = [[-1.3, 0], [1.3, 0], [2.55, 1.2], [2.55, 2.9], [1.35, 4.1], [-1.35, 4.1], [-2.55, 2.9], [-2.55, 1.2]];

const superHeavy: Piece = {
  box: [7.2, 0, 72.4],
  build(mesh) {
    mesh.material = BELL;
    for (const [count, r, from] of [[3, 0.93, 0], [10, 2.45, 18], [20, 4.12, 9]] as const)
      mesh.round(count, from, () => mesh.in(move(0, 0, r), () => bell(mesh, 0.65, 1.75, 0.15, count > 10 ? 20 : 24)));
    mesh.material = DARK;
    // Pipes and pumps over the bells, as the dark mass they are from any distance.
    for (const [count, r, from] of [[10, 2.45, 18], [20, 4.12, 9]] as const) mesh.round(count, from, () => mesh.in(move(0, 1.6, r), () => mesh.lathe([[0.26, 0], [0.52, 0.35], [0.52, 0.95], [0.3, 1.3]], 10)));
    mesh.lathe([[0, 2.1], [3.3, 2.1], [3.5, 2.7], [4.3, 2.75]], 48);
    mesh.material = BELL;
    mesh.lathe([[1.62, 1.95], [1.74, 1.95], [1.74, 2.1]], 64);
    mesh.lathe([[3.26, 1.9], [3.4, 1.9], [3.4, 2.7]], 64);
    mesh.round(20, 0, () => mesh.in(move(0, 2.25, 3.95), () => mesh.box(0.08, 0.9, 1)));
    mesh.material = STEEL;
    mesh.lathe([[4.3, 2.7], [R, 2.72], [R, 50.3]], 96);
    mesh.material = STRINGERS;
    mesh.lathe([[R, 50.3], [R + 0.04, 50.32], [R + 0.04, 51.5], [R, 51.52]], 96);
    mesh.material = STEEL;
    mesh.lathe([[R, 51.5], [R, LATTICE], [R - 0.1, LATTICE + 0.02], ...Array.from({ length: 9 }, (_, i) => [(R - 0.1) * Math.cos((i / 8) * (TAU / 4)), LATTICE + 2.1 * Math.sin((i / 8) * (TAU / 4))] as const)], 96);
    mesh.material = GREY;
    // The open ring the ship stands on: 40 struts in pairs up to a hoop.
    mesh.round(20, 0, () => {
      const [half, top, foot] = [TAU / 40, 72.1, LATTICE - 0.5];
      for (const side of [-1, 1]) mesh.rod([0, foot, R + 0.02], [Math.sin(side * half) * (R - 0.04), top, Math.cos(half) * (R - 0.04)], 0.1, 0.075, 8);
      mesh.in(move(0, LATTICE - 0.6, R), () => mesh.box(0.34, 0.8, 0.2, 0.05));
    });
    mesh.lathe([[R - 0.18, 72.02], [R + 0.03, 72.02], [R + 0.03, 72.3], [R - 0.18, 72.3], [R - 0.18, 72.02]], 96);
    // Two long chines and two short ones: boxes with a slanted top.
    mesh.material = STEEL;
    for (const [angle, low, high] of [[64, 5.2, 34.8], [116, 5.2, 34.8], [218, 6.2, 28.3], [322, 6.2, 28.3]] as const)
      mesh.in(times(turn(1, (angle - 90) * DEGREE), move(R - 0.35, 0)), () => mesh.slab([[0, low], [1.1, low], [1.35, low + 0.6], [1.35, high - 2.6], [0.35, high], [0, high]], 1.7, 0.14));
    mesh.material = GREY;
    mesh.in(times(turn(1, 90 * DEGREE), move(0, 36, R)), () => mesh.box(0.5, 62, 0.4, 0.1));
    for (let y = 8; y < 66; y += 1.83) mesh.in(times(turn(1, 90 * DEGREE), move(0, y, R + 0.1)), () => mesh.box(0.78, 0.12, 0.36, 0.03));
    for (const angle of [0, 180, 270])
      mesh.in(turn(1, angle * DEGREE), () => {
        mesh.material = DARK;
        mesh.rod([0, 65.8, R - 0.2], [0, 65.8, R + 1.2], 0.42, 0.34, 20);
        mesh.material = BLACK;
        mesh.in(all(move(0, 65.8, R + 0.55), turn(0, TAU / 4)), () => mesh.lattice(bigFin, 0.44, 0.05, 0.62).frame(bigFin, 0.09, 0.7));
        mesh.material = STEEL;
        patch(mesh, () => R, 0, 65.8, 2.1, 2.1, { lift: 0.05 });
      });
  },
};

/* -------------------------------------------------------------- Starship */

const TALL = 52.1;
const ROUND = 13.2;
/** A tangent ogive with its point rubbed off. */
const shipNose = (down: number) => {
  const rho = (R * R + ROUND * ROUND) / (2 * R);
  const blunt = Math.min(1, down / 0.8);
  return down >= ROUND ? R : (Math.sqrt(rho * rho - (ROUND - down - 0.25 * (1 - down / ROUND)) ** 2) + R - rho) * Math.sqrt(blunt * (2 - blunt));
};
const ship: Wall = (_, y) => shipNose(Math.max(0, TALL - y));
const FORE = { angle: 76, low: 43.3, high: 49.4 };
const AFT = { angle: 93, out: 4.95 };

/** Where the front flap's hinge lies: up the side of the nose, leaning in with it. */
const foreHinge = (side: number): Place => {
  const [a, b] = [on(ship(0, FORE.low) + 0.12, side * FORE.angle, FORE.low), on(ship(0, FORE.high) + 0.12, side * FORE.angle, FORE.high)];
  const place = reach(a, b);
  const long = Math.hypot(...place.slice(4, 7));
  // Its flat side looks at the bare steel, and x points away from the craft.
  const y = place.slice(4, 7).map((v) => v / long) as unknown as Vec3;
  const out = on(1, side * (FORE.angle + 14), 0);
  const along = out[0] * y[0] + out[1] * y[1] + out[2] * y[2];
  const x = out.map((v, i) => v - along * y[i]!);
  const wide = Math.hypot(...x);
  const [p, q, r] = x.map((v) => v / wide) as [number, number, number];
  return [p, q, r, 0, ...y, 0, q * y[2] - r * y[1], r * y[0] - p * y[2], p * y[1] - q * y[0], 0, ...a, 1];
};
const back = (m: Place): Place => {
  const [a, b, c, , d, e, f, , g, h, i, , x, y, z] = m as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
  return [a, d, g, 0, b, e, h, 0, c, f, i, 0, -(a * x + b * y + c * z), -(d * x + e * y + f * z), -(g * x + h * y + i * z), 1];
};

const starship: Piece = {
  box: [8.7, 0, TALL],
  build(mesh) {
    mesh.material = HULL;
    mesh.lathe([[R, 0], ...Array.from({ length: 41 }, (_, i) => {
      const down = ROUND * (1 - i / 40) ** 1.6;
      return [shipNose(down), TALL - down] as const;
    })], 96);
    // The engine bay is open from below.
    mesh.material = STEEL;
    mesh.lathe([[4.4, 3.4], [4.4, 0], [R, 0]], 96);
    mesh.material = DARK;
    mesh.lathe([[0, 3.2], [4.4, 3.4]], 48);
    mesh.material = BELL;
    mesh.round(3, 60, () => mesh.in(move(0, 0.1, 0.92), () => bell(mesh, 0.65, 1.75, 0.15)));
    mesh.round(3, 0, () => mesh.in(move(0, 0.15, 2.9), () => bell(mesh, 1.15, 3, 0.16, 32)));
    // Two cable channels up the bare side, the two docking sockets, and what looks out.
    mesh.material = STEEL;
    for (const [angle, low, high] of [[-15, 5.2, 36.6], [22, 5.2, 36.2]] as const) mesh.in(times(turn(1, angle * DEGREE), move(0, (low + high) / 2, R)), () => mesh.box(0.42, high - low, 0.34, 0.1));
    for (const angle of [-38, 38])
      mesh.in(all(turn(1, angle * DEGREE), move(0, 35.9, R - 0.4), turn(0, TAU / 4)), () => {
        mesh.material = STEEL;
        mesh.lathe([[0.36, 0.5], [0.42, 1.05], [0.52, 1.05], [0.62, 0.3]], 24);
        mesh.material = DARK;
        mesh.lathe([[0.4, 0.6], [0, 0.6]], 24);
      });
    mesh.material = DARK;
    patch(mesh, ship, 9, 36.4, 0.7, 0.55, { lift: 0.02 });
    for (const angle of [-31, 31]) patch(mesh, ship, angle, 42.7, 0.62, 0.8, { square: 9, lift: 0.03 });
    patch(mesh, ship, -36, 27, 0.6, 0.6, { lift: 0.02 });
    patch(mesh, ship, 40, 9.2, 0.6, 0.6, { lift: 0.02 });
    [-1, 1].forEach((side, i) => {
      // The covers over the hinges, then the flaps. A flap is steel toward the bare side and tile on the other.
      mesh.material = TILE;
      mesh.in(times(turn(1, side * AFT.angle * DEGREE), move(0, 0, R - 0.25)), () => mesh.lathe([[0.2, 0.2], [0.8, 0.2], [0.8, 12.6], [0.5, 13.6], [0.1, 14.3]], 24, -TAU / 4.6, TAU / 4.6));
      mesh.in(foreHinge(side), () => mesh.lathe([[0.1, -0.7], [0.36, -0.1], [0.36, 6.3], [0.1, 7]], 16));
      mesh.part = 1 + i;
      mesh.material = side < 0 ? TILE : STEEL;
      mesh.in(foreHinge(side), () => mesh.slab([[0.1, 0.1], [3.05, -0.55], [3.5, 1.5], [0.1, 6.2]], 0.34, 0.09, side < 0 ? STEEL : TILE));
      mesh.part = 3 + i;
      mesh.material = STEEL;
      const flap: Flat = [[0, 0.25], [3.6, 0.25], [3.6, 8.3], [2.05, 12.8], [0, 12.8]];
      mesh.in(times(turn(1, side * (AFT.angle - 90) * DEGREE), move(side * AFT.out, 0)), () => mesh.slab(side < 0 ? flap.map(([x, y]) => [-x, y] as const).reverse() : flap, 0.42, 0.12, TILE));
      mesh.part = 0;
    });
  },
  parts({ flaps }) {
    // Folded, they lie back along the bare side.
    const fold = (1 - flaps) * 1.15;
    return [
      ...[-1, 1].map((side) => all(foreHinge(side), turn(1, -side * fold), back(foreHinge(side)))),
      ...[-1, 1].map((side) => {
        const at = times(turn(1, side * (AFT.angle - 90) * DEGREE), move(side * AFT.out, 0));
        return all(at, turn(1, -side * fold), back(at));
      }),
    ];
  },
};

/* ------------------------------------------------------------------ Seat */

/** The seat is worked out from the drawing in `seat.ts`: across and down in its units, and how many meters it stands forward. */
const SEAT = 322;
const at = (x: number, down: number, z: number): Vec3 => [(x - 151) / SEAT, (441.5 - down) / SEAT, z];
export type Path = (t: number) => Vec3;
export const path = (...points: Vec3[]): Path => {
  const [x, y, z] = [0, 1, 2].map((axis) => curve(points.map((point, i) => [i, point[axis]!] as const))) as [(t: number) => number, (t: number) => number, (t: number) => number];
  return (t) => [x(t * (points.length - 1)), y(t * (points.length - 1)), z(t * (points.length - 1))];
};
const mirror = (way: Path): Path => (t) => [-way(t)[0], way(t)[1], way(t)[2]];
/** Up one side, over the middle and down the other. */
const over = (way: Path): Path => (t) => (t < 0.5 ? way(2 * t) : mirror(way)(2 - 2 * t));
/** Rounds the two ends of something long off. */
const ends = (t: number, share: number) => Math.sqrt(Math.max(1e-4, 1 - Math.max(0, 1 - Math.min(t, 1 - t) / share) ** 2));

/** A bent bar. Its first and last row are the caps. */
export const tube = (mesh: Mesh, way: Path, r: number, steps = 40) =>
  mesh.skin(12, steps + 2, (a, b) => {
    const row = b * (steps + 2) - 1;
    const t = Math.min(1, Math.max(0, row / steps));
    const place = reach(way(Math.max(0, t - 0.01)), way(Math.min(1, t + 0.01)));
    const wide = row < -0.5 || row > steps + 0.5 ? r * 1e-3 : r;
    const [c, s, q] = [Math.cos(a * TAU) * wide, -Math.sin(a * TAU) * wide, way(t)];
    return [q[0] + c * place[0]! + s * place[8]!, q[1] + c * place[1]! + s * place[9]!, q[2] + c * place[2]! + s * place[10]!];
  });

/** Padding stretched between two bars, `thick` in its middle and hanging back by `deep`. */
const web = (mesh: Mesh, one: Path, other: Path, thick: number, deep = 0, steps = 32) =>
  mesh.skin(20, steps, (a, b) => {
    const t = Math.min(1, Math.max(0, b));
    const [p, q, k] = [one(t), other(t), (1 - Math.cos(a * TAU)) / 2];
    const side = (Math.sign(Math.sin(a * TAU)) * Math.abs(Math.sin(a * TAU)) ** 0.6 * thick * ends(t, 0.12)) / 2;
    return [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k) - deep * Math.sin(k * Math.PI) + side];
  }, (a, b) => [a * 0.3, b * 0.7]);

/** A cushion: a box with every edge blown round. */
const cushion = (mesh: Mesh, wide: number, high: number, deep: number, hard = 0.35) => {
  const bend = (v: number) => Math.sign(v) * Math.abs(v) ** hard;
  mesh.skin(36, 18, (a, b) => {
    const [t, f] = [-a * TAU, (b - 0.5) * Math.PI];
    const c = Math.max(1e-9, Math.cos(f)) ** hard;
    return [(wide / 2) * c * bend(Math.cos(t)), (high / 2) * bend(Math.sin(f)), (deep / 2) * c * bend(Math.sin(t))];
  });
};

/** A flat strap, `wide` in the drawing's units. */
const strap = (mesh: Mesh, from: Vec3, to: Vec3, wide: number) => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  mesh.in(all(reach(from, to), size(1, 1 / long, 1), move(0, long / 2)), () => mesh.box(wide / SEAT, long, 0.012, 0.004));
};

export const seat: Piece = {
  box: [0.4, 0, 1.33],
  build(mesh) {
    // It turns about its own middle, which is between the back and the feet.
    mesh.at = move(0, 0, -0.14);
    const rim = path(at(55, 172, 0.16), at(55, 135, 0.15), at(65.5, 95.5, 0.1), at(86, 58, 0.02), at(109, 27, -0.05), at(131, 14.5, -0.08), at(151, 14.5, -0.082));
    const neck = path(at(98, 148, -0.05), at(98, 130, -0.08), at(97, 100, -0.09), at(97, 75, -0.1), at(110, 62, -0.105), at(130, 58, -0.11), at(151, 58, -0.11));
    const side = path(at(97.5, 434.5, 0.42), at(78.5, 350, 0.3), at(71, 295, 0.19), at(67.5, 250, 0.07), at(72, 215, -0.02), at(92, 181, -0.1));
    const inner = path(at(111, 420, 0.36), at(98, 340, 0.26), at(95, 300, 0.14), at(94, 262, 0.02), at(96, 215, -0.07), at(97, 178, -0.12));
    mesh.material = SHELL;
    tube(mesh, over(rim), 0.0142, 72);
    mesh.material = PAD;
    web(mesh, over((t) => rim(mix(0.08, 1, t))), over(neck), 0.06, 0.05, 64);
    for (const sign of [-1, 1]) {
      const flip = (way: Path) => (sign > 0 ? mirror(way) : way);
      // Padding turns inside out when it is mirrored, so its two edges change places.
      const pad = (from: number, to: number, thick: number) => {
        const [one, other] = [side, inner].map((way) => flip((t) => way(mix(from, to, t)))) as [Path, Path];
        return sign > 0 ? web(mesh, other, one, thick, 0.01) : web(mesh, one, other, thick, 0.01);
      };
      mesh.material = PAD;
      pad(0.61, 0.97, 0.05);
      // Beside the head, along the back, and under each thigh.
      mesh.in(all(move(sign * 0.2, 1.005, -0.02), turn(2, sign * 0.2), turn(1, -sign * 0.5)), () => cushion(mesh, 0.06, 0.18, 0.13, 0.6));
      mesh.in(move(sign * 0.15, 0.77, -0.075), () => cushion(mesh, 0.05, 0.42, 0.1, 0.5));
      mesh.in(all(move(sign * 0.082, 0.468, 0.16), turn(0, 1.98)), () => cushion(mesh, 0.155, 0.42, 0.075));
      mesh.material = SHELL;
      tube(mesh, flip(side), 0.0112);
      mesh.in(all(move(...at(151 + sign * 28, 144, -0.03)), turn(2, -sign * 0.22)), () => mesh.box(0.04, 0.035, 0.03, 0.008));
      mesh.material = GREY;
      pad(0, 0.62, 0.03);
      mesh.material = BELT;
      strap(mesh, at(151 + sign * 33, 112, -0.05), at(151 + sign * 7, 232, -0.01), 13);
      strap(mesh, at(151 + sign * 56, 246, -0.02), at(151 + sign * 10, 241, 0.02), 13);
      strap(mesh, at(151 + sign * 20, 249, 0.03), at(151 + sign * 4, 318, 0.366), 12);
    }
    // The shell behind it all, the back in three cushions, and the head's with its light bar.
    mesh.material = SHELL;
    mesh.in(move(0, 0.84, -0.155), () => cushion(mesh, 0.36, 0.72, 0.1, 0.4));
    mesh.in(all(move(0, 0.43, 0.13), turn(0, 1.98)), () => cushion(mesh, 0.33, 0.5, 0.06, 0.3));
    tube(mesh, path(at(101, 128, -0.09), at(101, 84, -0.085), at(106, 69, -0.085), at(122, 65, -0.085), at(180, 65, -0.085), at(196, 69, -0.085), at(201, 84, -0.085), at(201, 128, -0.09)), 0.0155, 56);
    mesh.in(move(0, 1.058, -0.045), () => cushion(mesh, 0.18, 0.017, 0.02, 0.5));
    mesh.in(move(0, 0.0165, 0.445), () => cushion(mesh, 0.36, 0.033, 0.045, 0.3));
    mesh.material = GREY;
    for (const x of [-0.1, 0.1]) mesh.in(move(x, 0.82, -0.205), () => mesh.box(0.035, 0.56, 0.03, 0.01));
    mesh.material = PAD;
    mesh.in(move(0, 0.79, -0.115), () => cushion(mesh, 0.31, 0.5, 0.07));
    for (const y of [0.625, 0.785, 0.945]) mesh.in(move(0, y, -0.1), () => cushion(mesh, 0.31, 0.168, 0.085));
    mesh.in(move(0, 1.082, -0.08), () => cushion(mesh, 0.285, 0.155, 0.07, 0.3));
    // The buckle all five belts meet in.
    mesh.material = BELT;
    strap(mesh, at(151, 249, 0.02), at(151, 318, 0.35), 13);
    mesh.material = GREY;
    mesh.in(all(move(...at(151, 240, 0.02)), turn(0, TAU / 4)), () => {
      for (const angle of [0, 122, 238, 65, 295]) mesh.in(all(turn(1, angle * DEGREE), move(0, 0, 0.044)), () => mesh.box(0.034, 0.012, 0.04, 0.004));
      mesh.material = SHELL;
      mesh.lathe([[0.04, -0.01], [0.04, 0.012], [0.032, 0.02], [0.03, 0.017], [0, 0.017]], 32);
    });
    mesh.in(move(...at(151, 319.5, 0.372)), () => mesh.box(0.068, 0.033, 0.03, 0.01));
    // From the knees down: a panel behind the legs, and the tray the feet stand on.
    mesh.material = DARK;
    mesh.in(all(move(0, 0.235, 0.29), turn(0, -0.1)), () => mesh.slab([[-0.125, -0.13], [0.125, -0.13], [0.16, 0.13], [-0.16, 0.13]], 0.02, 0.005));
    mesh.material = GREY;
    mesh.in(all(move(0, 0.07, 0.34), turn(0, 0.42 - TAU / 4)), () => {
      mesh.slab([[-0.14, -0.115], [0.14, -0.115], [0.125, 0.115], [-0.125, 0.115]], 0.024, 0.008);
      mesh.material = DARK;
      for (const [x, y] of [[30.5, 0.06], [13, 0.06], [21.7, 0], [32, -0.06], [11, -0.06]] as const)
        for (const sign of [-1, 1]) mesh.in(all(move((sign * x) / SEAT, y, 0.0125), turn(0, TAU / 4)), () => mesh.lathe([[0.0085, 0], [0, 0]], 12));
    });
    // What the hands find at the sides: a handset on the right, latches on the left.
    mesh.material = SHELL;
    for (const [x, down, z, wide, high] of [[220, 325, 0.25, 20, 38], [234.5, 270.5, 0.12, 9, 17], [76.5, 273, 0.13, 23, 9], [79.5, 289.5, 0.17, 20, 10], [96.7, 334.5, 0.27, 10, 15]] as const) mesh.in(move(...at(x, down, z)), () => cushion(mesh, wide / SEAT, high / SEAT, 0.06, 0.3));
  },
};

/** One craft, the pose it is usually shown in, and the lines `measures` draws. */
export interface Craft {
  /** What a screen reader hears when there is no label. */
  says: string;
  pose: readonly [yaw: number, pitch: number, roll: number];
  /** Radius and height of what has to fit, with everything folded out. */
  wide: number;
  tall: number;
  /** The same with the legs out: half the width, and how far below the base they reach. */
  out?: { wide: number; low: number };
  /** What stands on the ground, where that is less than the whole: half its width, and how far in front of the middle it is. */
  foot?: readonly [wide: number, front: number];
  /** Diameter and height as they are published, in meters. */
  across: number;
  high: number;
  pieces: (more: { payload: Payload; capsule: boolean }) => { piece: Piece; at?: Place }[];
}

const DRAGON = dragon(true);
const CAPSULE = dragon(false);
const FALCON = { fairing: falcon('fairing'), dragon: falcon('dragon'), none: falcon('none') };

export const CRAFT: Record<ModelName, Craft> = {
  dragon: { says: 'Dragon', pose: [0, 0, 0], wide: 2.57, tall: 8.1, across: 4, high: 8.1, pieces: ({ capsule: alone }) => [alone ? { piece: CAPSULE, at: move(0, -3.44) } : { piece: DRAGON }] },
  'falcon-9': {
    says: 'Falcon 9',
    pose: [24, 6, 0],
    wide: 2.7,
    tall: 70,
    out: { wide: 9.3, low: -2.7 },
    across: 3.66,
    high: 70,
    pieces: ({ payload }) => [{ piece: FALCON[payload] ?? FALCON.fairing }, ...(payload === 'dragon' ? [{ piece: DRAGON, at: move(0, TOP) }] : [])],
  },
  'super-heavy': { says: 'Super Heavy', pose: [40, 6, 0], wide: 9.2, tall: 72.3, across: 9, high: 72.3, pieces: () => [{ piece: superHeavy }] },
  starship: { says: 'Starship', pose: [-42, 6, 0], wide: 8.6, tall: TALL, across: 9, high: TALL, pieces: () => [{ piece: starship }] },
  'starship-stack': { says: 'Starship on Super Heavy', pose: [-42, 6, 0], wide: 9.2, tall: 124.4, across: 9, high: 124.4, pieces: () => [{ piece: superHeavy }, { piece: starship, at: move(0, 72.3) }] },
  seat: { says: 'A crew seat', pose: [-24, 8, 0], wide: 0.4, foot: [0.24, 0.16], tall: 1.326, across: 0.63, high: 1.33, pieces: () => [{ piece: seat }] },
};
