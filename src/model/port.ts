import type { Vec3 } from '../flight/geometry.ts';
import { DARK, DEGREE, GREY, GUIDE, MATT, mix, path, type Piece, PRINT, SHADE, STEEL, TAB, tube, WHITE } from './craft.ts';
import { all, type Flat, type Mesh, move, TAU, turn } from './mesh.ts';

/**
 * The docking port at the front of the station, as a craft that comes in to it sees it. The middle of its ring is at 0, x is
 * to the right, y is up and z comes toward you, all in meters. The ring and its guides follow the drawings of the
 * International Docking System Standard, and what stands round them follows the film named in docs/VEHICLES.md.
 */

/** Turns what is drawn round y so it stands round the way in, with its top toward you. */
const FRONT = turn(0, TAU / 4);
const front = (mesh: Mesh, draw: () => void) => mesh.in(FRONT, draw);
/** A point on the ring's face: `angle` clockwise from the top. */
const at = (r: number, angle: number, z = 0): Vec3 => [r * Math.sin(angle * DEGREE), r * Math.cos(angle * DEGREE), z];
const about = (angle: number) => turn(2, -angle * DEGREE);

/** The ring a guide stands on, and the passage its tip ends at, as half of the 1.2 m and 0.8 m of the standard. */
const RING = 0.6;
const PASSAGE = 0.4;
/** How far the tip of a guide stands out. */
const OUT = 0.17;

/** One of the three large guides: a sixth of the ring, leaning in and toward you, with bars across it. */
const guide = (mesh: Mesh) => {
  const lift = (r: number, z = 0): number => ((RING - r) / (RING - PASSAGE)) * OUT + z;
  const on = (r: number, angle: number, z = 0.012): Vec3 => at(r, angle, lift(r, z));
  // Its edges run in from the ends of the sixth, and its tip lies on the passage.
  const reach = (t: number) => mix(30, 13, t);
  mesh.material = GUIDE;
  mesh.skin(18, 6, (a, b) => on(mix(RING * 0.985, PASSAGE, b), mix(-1, 1, a) * reach(b), 0));
  // The same from behind, for the light that comes round it.
  mesh.skin(18, 6, (a, b) => on(mix(RING * 0.985, PASSAGE, b), mix(1, -1, a) * reach(b), -0.006));
  mesh.material = WHITE;
  const bar = (from: Vec3, to: Vec3, r = 0.0075) => mesh.rod(from, to, r, r, 8);
  for (const side of [-1, 1]) {
    bar(on(RING * 0.985, 30 * side), on(PASSAGE, 13 * side), 0.009);
    bar(on(RING * 0.94, 11 * side), on(PASSAGE, 13 * side));
    bar(on(RING * 0.94, 11 * side), on(PASSAGE, 0));
  }
  tube(mesh, (t) => on(PASSAGE, mix(-13, 13, t)), 0.009, 12);
  tube(mesh, (t) => on(RING * 0.94, mix(-27, 27, t)), 0.0065, 16);
};

/** The target a crew lines up on: a white cross with a dark ring, and a small cross on a post in front of it. */
const target = (mesh: Mesh) => {
  const corner: Flat = [[0.076, 0.078], [0.262, 0.078], [0.262, 0.092], [0.108, 0.196], [0.076, 0.196]];
  mesh.material = DARK;
  for (const turned of [1, -1]) for (const up of [1, -1]) mesh.slab((turned * up > 0 ? corner : [...corner].reverse()).map(([x, y]) => [x * turned, y * up] as const), 0.02, 0.004);
  mesh.material = PRINT;
  mesh.box(0.566, 0.137, 0.03, 0.004);
  mesh.box(0.128, 0.4, 0.03, 0.004);
  mesh.slab(Array.from({ length: 8 }, (_, i) => at(0.158, -22.5 - i * 45).slice(0, 2) as unknown as readonly [number, number]), 0.031, 0.004);
  mesh.in(move(0, 0, 0.0165), () => {
    mesh.material = DARK;
    front(mesh, () => mesh.round(4, 45, () => mesh.lathe([[0.122, 0], [0.122, 0.003], [0.088, 0.003], [0.088, 0]], 14, -30 * DEGREE, 30 * DEGREE)));
    // The lines a small error shows against.
    mesh.box(0.5, 0.004, 0.003, 0);
    mesh.box(0.004, 0.36, 0.003, 0);
    for (const side of [-1, 1]) {
      for (const [x, y] of [[0.268, 0.043], [0.268, -0.043], [0.268, 0], [0.2, 0.03], [0.2, -0.03]] as const) mesh.in(move(x * side, y), () => mesh.box(0.02, 0.012, 0.003, 0));
      for (const x of [-0.045, 0, 0.045]) mesh.in(move(x, 0.186 * side), () => mesh.box(0.013, 0.02, 0.003, 0));
      for (const x of [-0.022, 0.022]) for (const y of [0.075, 0.135]) mesh.in(move(x, y * side), () => mesh.box(0.005, 0.045, 0.003, 0));
    }
  });
  mesh.material = GREY;
  mesh.rod([0, 0, 0], [0, 0, 0.16], 0.008, 0.006, 8);
  mesh.material = WHITE;
  mesh.in(move(0, 0, 0.16), () => {
    mesh.box(0.09, 0.012, 0.006, 0);
    mesh.box(0.012, 0.09, 0.006, 0);
  });
};

/** A mirror ball on an arm, which the craft's lidar looks for. */
const mirror = (mesh: Mesh, from: Vec3, to: Vec3) => {
  mesh.material = SHADE;
  mesh.rod(from, to, 0.028, 0.02, 10);
  mesh.material = GREY;
  mesh.in(move(...to), () => front(mesh, () => mesh.lathe([[0.05, 0], [0.052, 0.03], [0.044, 0.06], [0.025, 0.08], [0, 0.086]], 20)));
};

const ring: Piece = {
  // The light is drawn sharp in this much room round the ring.
  box: [2.2, -1.5, 1.5],
  build(mesh) {
    front(mesh, () => {
      mesh.material = MATT;
      mesh.lathe([[0.8, -0.62], [0.82, -0.5], [0.82, -0.2], [0.795, -0.11], [0.742, -0.045], [0.735, 0], [0.668, 0.004], [0.655, -0.004], [0.632, 0.004], [0.605, 0], [0.6, -0.05], [0.6, -0.36]], 96);
      mesh.material = SHADE;
      mesh.lathe([[0.6, -0.36], [0.5, -0.4]], 64);
      // The way in, which gets a little wider toward the hatch.
      mesh.material = MATT;
      mesh.lathe([[0.5, -0.4], [0.49, -0.36], [0.415, -0.35], [0.405, -0.38], [0.44, -1.72]], 64);
      // Where the twelve hooks are.
      mesh.material = DARK;
      mesh.round(12, 15, () => mesh.lathe([[0.72, 0.001], [0.716, 0.006], [0.69, 0.006], [0.686, 0.001]], 6, -4.5 * DEGREE, 4.5 * DEGREE));
    });
    // Three large guides, and between them the three plates the latches of the craft catch.
    for (const angle of [30, 150, 270]) mesh.in(about(angle), () => guide(mesh));
    for (const angle of [90, 210, 330])
      mesh.in(about(angle), () => {
        mesh.material = TAB;
        mesh.in(all(move(0, 0.592, 0.004), turn(0, -0.3)), () => mesh.slab([[-0.125, -0.022], [-0.055, -0.075], [0.055, -0.075], [0.125, -0.022], [0, 0.004]], 0.016, 0.003));
      });
    // Round the ring: four blocks, a bracket, a light, a pipe and the mirrors.
    mesh.material = MATT;
    for (const [angle, wide, deep] of [[93, 0.24, 0.07], [180, 0.62, 0.13], [272, 0.42, 0.11]] as const)
      mesh.in(all(about(angle), move(0, 0.795 + deep / 2, -0.17)), () => mesh.box(wide, deep, 0.16, 0.012));
    mesh.in(all(move(0.93, 0.72, -0.42), turn(2, -0.62)), () => {
      mesh.material = SHADE;
      mesh.slab([[-0.3, -0.13], [0.36, -0.13], [0.4, -0.09], [0.4, 0.11], [0.3, 0.16], [-0.26, 0.16], [-0.32, 0.1], [-0.33, -0.1]], 0.05, 0.01);
      mesh.material = DARK;
      for (const [x, y] of [[-0.2, 0.05], [-0.02, 0.05], [0.16, 0.05], [0.32, 0.02], [-0.1, -0.07], [0.08, -0.07], [0.26, -0.08]] as const)
        mesh.in(move(x, y, 0.026), () => front(mesh, () => mesh.lathe([[0.042, 0], [0, 0.001]], 18)));
      mesh.material = GREY;
      for (const x of [-0.28, 0.24]) mesh.in(move(x, -0.02, 0.027), () => front(mesh, () => mesh.lathe([[0.018, 0], [0.014, 0.012], [0, 0.012]], 10)));
    });
    mesh.in(move(0.86, -0.56, -0.32), () => {
      mesh.material = SHADE;
      mesh.in(all(move(-0.1, -0.17, -0.02), turn(2, 0.6)), () => mesh.box(0.24, 0.3, 0.12, 0.015));
      mesh.material = GREY;
      front(mesh, () => mesh.lathe([[0.125, -0.2], [0.13, 0.12], [0.12, 0.135], [0.062, 0.135], [0.055, 0.06]], 40));
      mesh.material = DARK;
      front(mesh, () => mesh.lathe([[0.055, 0.06], [0, 0.05]], 24));
    });
    mesh.material = GREY;
    mesh.rod([-1.12, -0.31, -0.62], [-0.8, -0.1, -0.42], 0.085, 0.085, 24);
    mesh.material = STEEL;
    mesh.in(all(move(0.33, 0.92, -0.34), turn(2, -0.4)), () => mesh.box(0.15, 0.12, 0.16, 0.03));
    mirror(mesh, [0, 0.8, -0.25], [-0.02, 1.13, -0.12]);
    mirror(mesh, [-0.62, -0.5, -0.3], [-0.86, -0.72, -0.14]);
    mirror(mesh, [-1.5, -1.05, -1.2], [-2.3, -1.72, -0.5]);

    // The panel the cables are plugged into.
    mesh.in(all(move(-0.985, 0.36, -0.36), turn(2, 0.03)), () => {
      mesh.material = SHADE;
      mesh.box(0.09, 0.66, 0.06, 0.01);
      mesh.material = GREY;
      for (let i = 0; i < 7; i++) mesh.in(move(0, 0.27 - i * 0.09, 0.03), () => front(mesh, () => mesh.lathe([[0.024, 0], [0.024, 0.03], [0.012, 0.034], [0, 0.034]], 12)));
    });
    // White cables. They hang loose, so no two follow the same line, and the same ones are there every time.
    mesh.material = WHITE;
    const cable = (r: number, ...points: Vec3[]) => tube(mesh, path(...points), r, 10 * points.length);
    for (let i = 0; i < 6; i++) {
      const [y, sway] = [0.63 - i * 0.09, Math.sin(i * 2.3) * 0.03];
      cable(0.0085, [-0.985, y, -0.32], [-0.94 + sway, y - 0.04, -0.26], [-0.9 - sway, y - 0.13, -0.3], at(0.85, 292 - i * 5, -0.42));
    }
    for (const [i, r] of [0.835, 0.86, 0.89, 0.915].entries())
      cable(0.0095, at(r, 303 + i * 5, -0.34 - i * 0.03), at(r + 0.02, 325 + i * 3, -0.26), at(r + 0.045 + i * 0.012, 347, -0.27), at(r + 0.07 + i * 0.03, 12, -0.3), at(1.1 + i * 0.05, 34, -0.42), at(1.4 + i * 0.06, 55 - i * 3, -0.9), at(1.36 + i * 0.05, 74 - i * 2, -1.3));
    for (const [i, r] of [0.84, 0.87, 0.9].entries()) cable(0.0085, at(r, 236 - i * 3, -0.3), at(r + 0.03, 222, -0.24), at(r + 0.02 - i * 0.02, 206, -0.28), at(r - 0.01, 194 + i * 2, -0.36));
    for (const [i, r] of [0.85, 0.88, 0.92, 0.95].entries())
      cable(0.0095, at(r, 60 + i * 4, -0.4), at(r + 0.04, 76 + i * 3, -0.28), at(r + 0.02, 94, -0.3 - i * 0.02), at(r - 0.01 + i * 0.015, 112 - i * 2, -0.34), at(r + 0.05, 124, -0.5));
    // Two bundles that come in from the modules, the right one in a long bend.
    for (let i = 0; i < 5; i++) {
      const off = i * 0.028;
      cable(0.0105, [1.08 + off, 0.02 - off, -0.5], [1.3 + off, 0.42 + off, -0.62], [1.75, 0.62 + off, -1], [2.12 + off, 0.98 + off, -1.7], [2.02 + off, 1.5 + off, -2.3], [1.7, 1.78 + off, -2.9]);
      if (i < 4) cable(0.0095, [-0.95 - off, 0.66, -0.34], [-1.08 - off, 0.95 + off, -0.5], [-1.0 + off, 1.3 + off, -0.9], [-1.16 - off, 1.72, -1.5], [-1.44 + off, 2.08 + off, -2.4]);
    }
    for (const [x, sway] of [[-0.62, -0.1], [-0.46, -0.14], [0.52, 0.16], [0.68, 0.1]] as const) cable(0.007, [x, 0.84, -0.42], [x + sway, 1.12, -0.6], [x - sway * 1.4, 1.42, -1.2], [x + sway * 2, 1.86, -2.2]);
  },
};

/** The hatch at the end of the way in. The lamp of the craft lights it, so it doesn't lie in the dark a corner that deep would have. */
const hatch: Piece = {
  box: [1.8, -0.6, 0.6],
  build(mesh) {
    mesh.material = MATT;
    // It bulges toward you.
    front(mesh, () => mesh.lathe([[0.44, -1.72], [0.4, -1.7], [0.33, -1.645], [0.22, -1.605], [0.1, -1.59], [0, -1.588]], 64));
    // Its window, the target and a handle.
    mesh.material = GREY;
    mesh.in(move(0, 0.235, -1.6), () => front(mesh, () => mesh.lathe([[0.088, -0.02], [0.088, 0.014], [0.074, 0.014], [0.07, 0.004]], 32)));
    mesh.material = MATT;
    mesh.in(move(0, 0.235, -1.6), () => front(mesh, () => mesh.lathe([[0.07, 0.004], [0, 0.006]], 32)));
    mesh.in(move(0, 0, -1.535), () => target(mesh));
    mesh.material = GREY;
    tube(mesh, path([-0.09, -0.262, -1.61], [-0.086, -0.274, -1.565], [0, -0.275, -1.56], [0.086, -0.274, -1.565], [0.09, -0.262, -1.61]), 0.007, 24);
  },
};

/** What the ring is on: the adapter, the cone behind it, and the end of the module, whose wall is 4.4 m across. */
const FACE = -3.15;
const NODE = 2.2;
const behind: Piece = {
  box: [9, -3, 3],
  build(mesh) {
    front(mesh, () => {
      mesh.material = SHADE;
      mesh.lathe([[1.0, FACE], [0.98, -2.2], [0.93, -1.15], [0.9, -0.95], [0.8, -0.9], [0.8, -0.6]], 64);
      mesh.lathe([[NODE, -11], [NODE, FACE - 0.62], [NODE - 0.05, FACE - 0.5], [1.32, FACE], [1.26, FACE + 0.05], [1.0, FACE + 0.05]], 96);
      mesh.material = GREY;
      mesh.lathe([[NODE + 0.03, FACE - 0.74], [NODE + 0.03, FACE - 0.64], [NODE - 0.01, FACE - 0.6]], 96);
      mesh.lathe([[1.36, FACE + 0.03], [1.36, FACE + 0.09], [1.3, FACE + 0.1]], 80);
    });
    // Panels on the cone, with a gap between each and the next.
    mesh.material = SHADE;
    for (let i = 0; i < 12; i++) {
      if (i % 3 === 1) continue;
      mesh.in(all(about(i * 30 + 15), move(0, 1.76, FACE - 0.2), turn(0, 0.52)), () => mesh.slab([[-0.38, -0.36], [0.38, -0.36], [0.46, 0.36], [-0.46, 0.36]], 0.05, 0.012));
    }
    mesh.material = WHITE;
    for (const [angle, r] of [[38, 1.55], [97, 1.6], [161, 1.5], [214, 1.62], [283, 1.52], [334, 1.58]] as const)
      mesh.in(all(about(angle), move(0, r, FACE - 0.06), turn(0, 0.52)), () => mesh.box(0.34, 0.022, 0.04, 0.005));
    for (const side of [-1, 1]) {
      // A handrail along the top edge of each module, and the covers folded back below.
      mesh.in(all(move(side * 1.18, -1.62, FACE + 0.02), turn(2, -side * 0.12), turn(0, 0.9)), () => front(mesh, () => mesh.lathe([[0.36, 0], [0.34, 0.03], [0, 0.04]], 32)));
      mesh.material = GREY;
      mesh.rod([side * 0.42, 1.02, FACE + 0.02], [side * 0.9, 2.1, FACE - 0.4], 0.018, 0.018, 8);
      mesh.material = WHITE;
    }
    // The long modules at both sides lie across the way in, so you see their round walls.
    const along = (side: number, from: number, to: number, r: number, draw: (long: number) => void) =>
      mesh.in(all(move(side * from, 0, FACE - 0.5 - r), turn(2, (-side * TAU) / 4)), () => {
        mesh.lathe([[0, 0], [r - 0.25, 0], [r, 0.3], [r, to - from], [0, to - from]], 72);
        draw(to - from);
      });
    /** The angle round a module at which its wall faces you is 0. */
    const fit = (angle: number, y: number, r: number, wide: number, high: number, thick: number) => mesh.in(all(turn(1, angle * DEGREE), move(0, y, r)), () => mesh.box(wide, high, thick, 0.012));
    mesh.material = SHADE;
    along(-1, NODE + 0.25, NODE + 7.1, 2.24, () => {
      mesh.material = MATT;
      for (const [angle, y, wide, high] of [[24, 1.1, 0.62, 1.1], [-31, 1.3, 0.5, 1.7], [5, 2.6, 0.8, 0.5], [42, 2.9, 0.44, 0.9]] as const) fit(angle, y, 2.25, wide, high, 0.05);
      mesh.material = WHITE;
      for (const [angle, y] of [[13, 1.6], [-14, 0.9], [-20, 2.7]] as const) fit(angle, y, 2.31, 0.03, 0.9, 0.03);
      mesh.material = GREY;
      for (const y of [0.55, 2.05, 3.6]) mesh.lathe([[2.24, y], [2.29, y], [2.29, y + 0.07], [2.24, y + 0.07]], 72);
    });
    mesh.material = MATT;
    along(1, NODE + 0.25, NODE + 11.4, 2.2, () => {
      mesh.material = GREY;
      for (const y of [0.45, 1.6, 2.75, 3.9]) mesh.lathe([[2.2, y], [2.27, y], [2.27, y + 0.08], [2.2, y + 0.08]], 72);
      // Ribs under the blankets.
      mesh.material = SHADE;
      for (let y = 0.62; y < 3.8; y += 0.143) if (Math.abs(((y - 0.45) % 1.15) - 0.04) > 0.1) mesh.lathe([[2.2, y], [2.216, y + 0.01], [2.216, y + 0.05], [2.2, y + 0.06]], 72);
      mesh.material = WHITE;
      fit(-33, 1.9, 2.36, 0.2, 2.6, 0.24);
      fit(27, 1.7, 2.28, 0.03, 1.1, 0.03);
      fit(12, 2.8, 2.28, 0.03, 0.9, 0.03);
      mesh.material = MATT;
      for (const [angle, y, wide, high] of [[-8, 1.05, 0.7, 0.8], [36, 2.4, 0.8, 0.7], [19, 0.95, 0.4, 0.5]] as const) fit(angle, y, 2.23, wide, high, 0.07);
    });
  },
};

export const PORT = [{ piece: ring }, { piece: hatch }, { piece: behind }];
/** The room the light is sharp in. */
export const PORT_ROOM = ring.box;
