import type { Vec3 } from '../flight/geometry.ts';
import { BODY, DARK, GREY, HOLE, MATT, mix, PANEL, type Piece, RAIL, seat, SHADE, TAB, WALL } from './craft.ts';
import { all, type Flat, type Mesh, move, type Place, TAU, turn } from './mesh.ts';

/**
 * The cabin of Crew Dragon round its three displays, the way a crew in their seats sees it. The middle of the center display
 * is at 0, x is to the right, y is up and z comes toward the seats, all in meters. Nobody has published its sizes. A display is
 * 0.42 m wide next to the tablets that are strapped over it in a photograph, and the rest follows from that.
 */
export const DISPLAY = { wide: 0.42, high: (0.42 * 9) / 16, apart: 0.465 };
/** The keys under the displays: a plane as wide as three displays that leans back at the top. Its middle, and how far it leans. */
export const LEDGE = { wide: 1.356, high: 0.0875, y: -0.262, z: 0.044, lean: 0.27 };
export const ledge: Place = all(move(0, LEDGE.y, LEDGE.z), turn(0, -LEDGE.lean));
/** What is printed on the plate over the displays: the numbers on the two covers. */
export const PRINTED = { wide: 1.46, high: 0.18, y: 0.252, z: 0.0145 };

const half = { wide: DISPLAY.wide / 2, high: DISPLAY.high / 2 };
/** How far the panel stands in front of the glass. */
const RIM = 0.007;
const both = (draw: (side: 1 | -1) => void) => ([1, -1] as const).forEach(draw);
const rect = (mesh: Mesh, x: number, y: number, x2: number, y2: number, front: number, thick: number, edge = 0.0015) => mesh.in(move((x + x2) / 2, (y + y2) / 2, front - thick / 2), () => mesh.box(x2 - x, y2 - y, thick, edge));
/** An outline for the right side, or walked the other way round for the left. */
const sided = (outline: Flat, side: 1 | -1): Flat => (side > 0 ? outline : outline.map(([x, y]) => [-x, y] as const).reverse());

/** A round thing on the panel. Its profile is [radius, height], from the panel up. */
const knob = (mesh: Mesh, x: number, y: number, profile: Flat, steps = 24) => mesh.in(all(move(x, y, RIM), turn(0, TAU / 4)), () => mesh.lathe(profile, steps));
/** A rectangle with its corners rounded by `r`, each by its own share of it: lower left, lower right, upper right, upper left. */
const rounded = (x: number, y: number, x2: number, y2: number, r: number, share = [1, 1, 1, 1]): Flat =>
  ([[x, y, 1, 1], [x2, y, -1, 1], [x2, y2, -1, -1], [x, y2, 1, -1]] as const).flatMap(([cx, cy, right, up], corner) => {
    const own = r * share[corner]!;
    if (!own) return [[cx, cy] as const];
    const from = [TAU / 2, TAU * 0.75, 0, TAU / 4][corner]!;
    return [0, 1, 2, 3, 4].map((i) => [cx + own * (right + Math.cos(from + (i * TAU) / 16)), cy + own * (up + Math.sin(from + (i * TAU) / 16))] as const);
  });

/** A trough under the displays for a hand to rest in: a floor, a lip, and an end cut at an angle on each side. */
const tray = (mesh: Mesh, from: number, to: number) => {
  const [out, cut] = [0.05, 0.036];
  mesh.in(move((from + to) / 2, -0.176, RIM), () => {
    const long = (to - from) / 2;
    mesh.material = PANEL;
    mesh.in(turn(0, TAU / 4), () => mesh.slab([[-long, 0], [long, 0], [long - cut, out], [cut - long, out]], 0.005, 0.0012));
    mesh.material = RAIL;
    mesh.in(all(move(0, 0.007, out), turn(0, 0.34)), () => mesh.box((long - cut) * 2 + 0.004, 0.03, 0.005, 0.0018));
    both((side) => mesh.in(all(move((long - cut / 2) * side, 0.0065, out / 2), turn(1, side * Math.atan2(out, cut)), turn(0, 0.1)), () => mesh.box(Math.hypot(cut, out), 0.028, 0.005, 0.0018)));
    // One thin rib in the middle, from the panel down to the lip.
    mesh.in(turn(1, -TAU / 4), () => mesh.slab([[0, -0.002], [out - 0.002, -0.002], [out - 0.002, 0.018], [0, 0.026]], 0.003, 0.0006));
  });
};

/** Everything that is bolted together: the panel with the displays in it, the trays and the body the keys sit in. */
const panel: Piece = {
  box: [0.95, -0.5, 0.56],
  build(mesh) {
    const { apart } = DISPLAY;
    const wide = 0.875;
    // What is behind the glass, so a gap round a display is black.
    mesh.material = HOLE;
    rect(mesh, -0.7, -0.13, 0.7, 0.13, -0.003, 0.05);
    // And behind the seam over the displays, so that no light of the room comes through it.
    mesh.in(move(0, 0, -0.03), () => mesh.slab([[0.02 - wide, 0.12], [wide - 0.02, 0.12], [wide - 0.02, 0.27], [0.65, 0.485], [-0.65, 0.485], [0.02 - wide, 0.27]], 0.02, 0));
    // The panel is a frame round three openings.
    mesh.material = PANEL;
    const edge = apart + half.wide;
    rect(mesh, -edge - 0.03, half.high, edge + 0.03, 0.152, RIM, 0.05);
    rect(mesh, -wide, -0.165, wide, -half.high, RIM, 0.05);
    both((side) => {
      const [a, b] = [half.wide * side, (apart - half.wide) * side];
      rect(mesh, Math.min(a, b), -half.high, Math.max(a, b), half.high, RIM, 0.05);
      // An outline has to be convex, so the wing is a plate beside a strip.
      rect(mesh, Math.min(edge * side, (edge + 0.03) * side), -half.high, Math.max(edge * side, (edge + 0.03) * side), half.high, RIM, 0.05);
      mesh.in(move(0, 0, RIM - 0.025), () => mesh.slab(sided([[edge + 0.0305, -half.high], [wide, -half.high], [wide, 0.152], [edge + 0.0305, 0.152]], side), 0.05, 0.0015));
      // It goes on down beside the keys, as far as they do, with its corner cut.
      mesh.in(move(0, 0, RIM - 0.029), () => mesh.slab(sided([[0.735, -0.312], [0.815, -0.312], [wide, -0.25], [wide, -0.1665], [0.735, -0.1665]], side), 0.05, 0.0015));
    });
    // Over a seam a second plate goes on up, with its corners cut.
    mesh.in(move(0, 0, RIM - 0.026), () => mesh.slab([[-wide, 0.1545], [wide, 0.1545], [wide, 0.28], [0.66, 0.5], [-0.66, 0.5], [-wide, 0.28]], 0.05, 0.0015));
    both((side) => {
      const flat = (x: number, y: number, x2: number, y2: number, front: number, thick: number, edge = 0.0015) => rect(mesh, Math.min(x * side, x2 * side), y, Math.max(x * side, x2 * side), y2, front, thick, edge);
      mesh.material = HOLE;
      // A grille beside each outer display: three columns of slots.
      for (let row = 0; row < 30; row++) for (let i = 0; i < 3; i++) flat(0.752 + (i - 1.5) * 0.024 + 0.0015, 0.1 - row * 0.0052, 0.752 + (i - 0.5) * 0.024 - 0.0015, 0.1026 - row * 0.0052, RIM + 0.0004, 0.002, 0);
      // The matt patches on each side of the bolt, where something can be stuck on.
      flat(0.058, 0.212, 0.142, 0.239, RIM, 0.002, 0);
      // A dark gap round the cover, and the cover, hinged on its outer side.
      const cover = (grow: number) => sided(rounded(0.53 - grow, 0.172 - grow, 0.728 + grow, 0.336 + grow, 0.018 + grow, [1, 0.12, 0.12, 1]), side);
      mesh.in(move(0, 0, RIM - 0.0006), () => mesh.slab(cover(0.0022), 0.002, 0));
      mesh.material = PANEL;
      mesh.in(move(0, 0, RIM + 0.001), () => mesh.slab(cover(0), 0.006, 0.0012));
      mesh.material = GREY;
      for (const y of [0.2, 0.296]) flat(0.7295, y, 0.7345, y + 0.026, RIM + 0.005, 0.007, 0.001);
      // Its latch: a half ring to pull on, round a button, and the small bolts of the plate.
      mesh.material = GREY;
      knob(mesh, side * 0.5505, 0.262, [[0.0062, 0], [0.0062, 0.007], [0.0044, 0.0086], [0, 0.009]], 20);
      mesh.in(all(move(side * 0.5535, 0.262, RIM + 0.005), turn(2, side > 0 ? -TAU / 4 : TAU / 4), turn(0, TAU / 4)), () => mesh.lathe([[0.0116, 0], [0.0146, 0], [0.0146, 0.003], [0.0116, 0.003], [0.0116, 0]], 18, 0, TAU / 2));
      for (const [x, y] of [[0.42, 0.17], [0.3, 0.34], [0.8, 0.2]] as const) knob(mesh, side * x, y, BOLT, 14);
      // A socket low on each wing, for the cord of a headset.
      mesh.material = PANEL;
      knob(mesh, 0.8 * side, -0.118, [[0.026, 0], [0.026, 0.004], [0.0235, 0.006], [0.019, 0.006], [0.018, 0.001]], 32);
      mesh.material = HOLE;
      knob(mesh, 0.8 * side, -0.118, [[0.0185, 0], [0.0185, 0.0012], [0, 0.0012]], 24);
      mesh.material = GREY;
      knob(mesh, 0.8 * side, -0.118, [[0.0075, 0.001], [0.0075, 0.012], [0.0055, 0.012], [0.0052, 0.004], [0, 0.004]], 18);
    });
    // The bolt in the middle, with a cross in its head.
    mesh.material = GREY;
    knob(mesh, 0, 0.17, [[0.0066, 0], [0.0066, 0.003], [0.0056, 0.0042], [0, 0.0046]], 22);
    mesh.material = HOLE;
    for (const lean of [0.4, 0.4 + TAU / 4]) mesh.in(all(move(0, 0.17, RIM + 0.0045), turn(2, lean)), () => mesh.box(0.0056, 0.0012, 0.0008, 0));
    tray(mesh, -0.665, -0.085);
    tray(mesh, 0.085, 0.665);
    // The skirt behind the trays, and the body of the keys. Its middle comes up between the trays, and its ends are round.
    mesh.material = BODY;
    rect(mesh, -0.72, -0.24, 0.72, -0.1652, -0.006, 0.04);
    mesh.in(all(ledge, move(0, 0, -0.026)), () => {
      const [x, top, low] = [LEDGE.wide / 2 + 0.036, 0.058, -0.0345];
      mesh.slab(rounded(-x, low, x, top, 0.04, [0.9, 0.9, 0.4, 0.4]), 0.05, 0.003);
      mesh.in(move(0, 0, -0.0012), () => mesh.slab([[-0.17, top - 0.02], [0.17, top - 0.02], [0.086, top + 0.036], [-0.086, top + 0.036]], 0.05, 0.002));
    });
  },
};
const BOLT: Flat = [[0.0036, 0], [0.0036, 0.0016], [0.0028, 0.0024], [0.0018, 0.0024], [0.0016, 0.001], [0, 0.001]];

/** The room it hangs in: a white dish under it, the wall round that, and the gray roof over the seats. */
const room: Piece = {
  box: [2.2, -1.9, 1.5],
  build(mesh) {
    // Turned so that up the profile is toward the seats. Walked from the wall inward, the inside is what you see.
    mesh.in(all(move(0, 0.12, -0.62), turn(0, TAU / 4)), () => {
      mesh.material = WALL;
      const ring = (r: number, r2: number, y: number, y2: number) => mesh.lathe([[r2, y2], [r, y]], 96);
      // Its middle is behind the panel and is left out: slices that thin have no sure depth, and shine through as dots.
      ring(0.2, 0.52, 0, 0);
      ring(0.52, 0.524, 0, 0.012);
      ring(0.524, 0.86, 0.012, 0.02);
      ring(0.86, 0.868, 0.02, 0.05);
      ring(0.868, 1.2, 0.05, 0.16);
      ring(1.2, 1.72, 0.16, 1.1);
      ring(1.72, 1.9, 1.1, 2.9);
      mesh.material = SHADE;
      ring(0.5215, 0.5235, 0.0045, 0.0045);
    });
    // Seams of the dish and the round covers in the wall.
    mesh.material = MATT;
    for (const angle of [200, 250, 290, 340]) mesh.in(all(move(0, 0.12, -0.6), turn(2, (angle / 360) * TAU), move(0.69, 0, 0)), () => mesh.box(0.33, 0.002, 0.004, 0));
    // What is bolted to the dish: the bracket of a latch in the middle and a lever on each side of it.
    mesh.in(move(0, -0.44, -0.575), () => {
      mesh.material = WALL;
      mesh.box(0.16, 0.05, 0.05, 0.008);
      mesh.in(move(0, -0.045, 0.004), () => mesh.box(0.1, 0.05, 0.036, 0.008));
      mesh.material = MATT;
      both((side) => mesh.in(move(side * 0.1, 0.012, 0), () => mesh.box(0.05, 0.024, 0.024, 0.006)));
    });
    both((side) => mesh.in(all(move(side * 0.36, -0.42, -0.56), turn(2, side * 0.22)), () => {
      mesh.material = WALL;
      mesh.box(0.05, 0.11, 0.024, 0.008);
      mesh.material = MATT;
      mesh.in(move(0, -0.02, 0.013), () => mesh.box(0.03, 0.05, 0.004, 0.002));
    }));
    both((side) => {
      mesh.in(all(move(side * 1.5, -0.12, 0.08), turn(1, -side * 1.06), turn(0, TAU / 4)), () => {
        mesh.material = GREY;
        mesh.lathe([[0.2, 0], [0.2, 0.02], [0.185, 0.026], [0.178, 0.02]], 48);
        mesh.material = SHADE;
        mesh.lathe([[0.179, 0.016], [0, 0.016]], 48);
      });
    });
    // The roof: a plate that rises toward the seats, and one down each side of it.
    mesh.material = SHADE;
    const roof = (from: Vec3, to: Vec3, from2: Vec3, to2: Vec3) => mesh.skin(4, 4, (a, b) => [0, 1, 2].map((i) => mix(mix(from[i]!, to[i]!, a), mix(from2[i]!, to2[i]!, a), b)) as unknown as Vec3);
    roof([-0.67, 0.5, -0.02], [0.67, 0.5, -0.02], [-0.92, 0.86, 1.9], [0.92, 0.86, 1.9]);
    roof([0.67, 0.5, -0.02], [0.88, 0.28, -0.02], [0.92, 0.86, 1.9], [1.35, 0.36, 1.9]);
    roof([-0.88, 0.28, -0.02], [-0.67, 0.5, -0.02], [-1.35, 0.36, 1.9], [-0.92, 0.86, 1.9]);
    // The lamps in its corners.
    both((side) => {
      mesh.in(all(move(side * 0.7, 0.475, 0.16), turn(2, side * -0.8), turn(0, 1.35)), () => {
        mesh.material = GREY;
        mesh.box(0.16, 0.075, 0.012, 0.004);
        mesh.material = TAB;
        mesh.in(move(0, 0, 0.006), () => mesh.box(0.145, 0.06, 0.006, 0.002));
      });
    });
  },
};

export const CABIN = [{ piece: panel }, { piece: room }];
export const CABIN_ROOM: Piece['box'] = [1.1, -0.75, 0.75];
/** The two seats in the middle, from behind. They stand in front of the displays, so they are drawn on their own, over them. */
export const SEATS = ([1, -1] as const).map((side) => ({ piece: seat, at: all(move(side * 0.8, -1.06, 0.64), turn(1, TAU / 2)) }));
