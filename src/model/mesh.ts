import type { Vec3 } from '../flight/geometry.ts';

export const TAU = Math.PI * 2;

/** Where a thing stands: four columns of four, the way the shader reads them. */
export type Place = readonly number[];
export type Flat = readonly (readonly [number, number])[];

export const HERE: Place = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const times = (a: Place, b: Place): Place => a.map((_, i) => [0, 1, 2, 3].reduce((sum, k) => sum + a[(i % 4) + k * 4]! * b[(i >> 2) * 4 + k]!, 0));
export const move = (x: number, y: number, z = 0): Place => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const size = (x: number, y = x, z = x): Place => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
/** Turns about x, y or z (0, 1, 2), in radians. */
export const turn = (axis: 0 | 1 | 2, angle: number): Place => {
  const [a, b] = [(axis + 1) % 3, (axis + 2) % 3];
  const place = [...HERE];
  place[a * 5] = place[b * 5] = Math.cos(angle);
  place[a * 4 + b] = Math.sin(angle);
  place[b * 4 + a] = -Math.sin(angle);
  return place;
};
export const all = (...places: Place[]): Place => places.reduce(times);

const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
};

/** Puts something that stands one meter tall on y between two points. A strut follows the leg it holds this way. */
export const reach = (from: Vec3, to: Vec3): Place => {
  const along = minus(to, from);
  const y = unit(along);
  const x = unit(cross(y, Math.abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  return [...x, 0, ...along, 0, ...cross(x, y), 0, ...from, 1];
};

/**
 * Collects a craft as triangles, in meters, y up and z toward you. Everything is a closed shape seen from outside, so the
 * card can skip the half that faces away.
 */
export class Mesh {
  /** Ten numbers a point: where it is, which way it faces, its material, the part it moves with, and where it is on the skin, in meters. */
  readonly points: number[] = [];
  readonly faces: number[] = [];
  /** The same shape with half the rows and half the columns, for what only asks whether something is in the way. */
  readonly coarse: number[] = [];
  at: Place = HERE;
  material = 0;
  part = 0;

  /** Runs `draw` with everything in it moved to `place`. */
  in(place: Place, draw: () => void): this {
    const was = this.at;
    this.at = times(was, place);
    draw();
    this.at = was;
    return this;
  }

  /** The same thing a number of times round the craft. `from` is where the first one stands, in degrees. */
  round(count: number, from: number, draw: (i: number) => void): this {
    for (let i = 0; i < count; i++) this.in(turn(1, (from / 360 + i / count) * TAU), () => draw(i));
    return this;
  }

  /** Round and up on the skin are the two sides of a plate, unless a shape knows better. */
  private add([x, y, z]: Vec3, [a, b, c]: Vec3, [round, up]: readonly [number, number] = [x + z, y]) {
    const m = this.at as number[];
    this.points.push(
      m[0]! * x + m[4]! * y + m[8]! * z + m[12]!,
      m[1]! * x + m[5]! * y + m[9]! * z + m[13]!,
      m[2]! * x + m[6]! * y + m[10]! * z + m[14]!,
      m[0]! * a + m[4]! * b + m[8]! * c,
      m[1]! * a + m[5]! * b + m[9]! * c,
      m[2]! * a + m[6]! * b + m[10]! * c,
      this.material,
      this.part,
      round,
      up,
    );
  }

  private get next() {
    return this.points.length / 10;
  }

  private grid(across: number, up: number, point: (i: number, j: number) => void) {
    const [first, row] = [this.next, across + 1];
    for (let j = 0; j <= up; j++) for (let i = 0; i <= across; i++) point(i, j);
    for (const [faces, step] of [[this.faces, 1], [this.coarse, 2]] as const) {
      const [p, q] = [across % step ? 1 : step, up % step ? 1 : step];
      for (let j = 0; j < up; j += q)
        for (let i = 0; i < across; i += p) {
          const a = first + j * row + i;
          const b = a + q * row;
          faces.push(a, a + p, b + p, a, b + p, b);
        }
    }
  }

  /**
   * A skin over any function of two numbers from 0 to 1. It faces the way a right hand turning from the first to the second
   * points. Every point is worked out once: a row past each edge is there only to say which way the edge faces.
   */
  skin(across: number, up: number, f: (a: number, b: number) => Vec3, on?: (a: number, b: number) => readonly [number, number]): this {
    const at = Array.from({ length: up + 3 }, (_, j) => Array.from({ length: across + 3 }, (_, i) => f((i - 1) / across, (j - 1) / up)));
    this.grid(across, up, (i, j) => {
      const facing = cross(minus(at[j + 1]![i + 2]!, at[j + 1]![i]!), minus(at[j + 2]![i + 1]!, at[j]![i + 1]!));
      this.add(at[j + 1]![i + 1]!, unit(facing), on?.(i / across, j / up));
    });
    return this;
  }

  /**
   * A profile of [radius, height] turned round y. Walk it with the outside on your right: up the outer wall, in over the
   * top. Corners under 35° are smooth and sharper ones stay sharp. A long wall gets corners on its way up, for the shade on it.
   */
  lathe(profile: Flat, steps = 48, from = 0, to = TAU): this {
    const widest = Math.max(...profile.map(([r]) => r));
    const facing = profile.slice(1).map(([r, y], i) => {
      const [dr, dy] = [r - profile[i]![0], y - profile[i]![1]];
      const long = Math.hypot(dr, dy) || 1;
      return [dy / long, -dr / long] as const;
    });
    facing.forEach((own, s) => {
      const [[r0, y0], [r1, y1]] = [profile[s]!, profile[s + 1]!];
      const rows = Math.ceil(Math.hypot(r1 - r0, y1 - y0) / (1 + widest * 0.7));
      this.grid(steps, rows, (i, j) => {
        const [r, y] = [r0 + ((r1 - r0) * j) / rows, y0 + ((y1 - y0) * j) / rows];
        const next = j === 0 ? facing[s - 1] : j === rows ? facing[s + 1] : undefined;
        const [out, up] = next && next[0] * own[0] + next[1] * own[1] > 0.82 ? [next[0] + own[0], next[1] + own[1]] : own;
        const angle = from + ((to - from) * i) / steps;
        this.add([r * Math.sin(angle), y, r * Math.cos(angle)], unit([out * Math.sin(angle), up, out * Math.cos(angle)]), [angle * widest, y]);
      });
    });
    return this;
  }

  /** A plate with a rounded-off edge: a convex outline, walked against the clock, `thick` meters through z. The back can be another material. */
  slab(outline: Flat, thick: number, edge = 0.04, back = this.material): this {
    const count = outline.length;
    const inset = outline.map(([x, y], i) => {
      const [[ax, ay], [bx, by]] = [outline[(i + count - 1) % count]!, outline[(i + 1) % count]!];
      const [p, q] = [unit([x - ax, y - ay, 0]), unit([bx - x, by - y, 0])];
      const k = edge / Math.max(0.3, 1 + p[0] * q[0] + p[1] * q[1]);
      return [x - (p[1] + q[1]) * k, y + (p[0] + q[0]) * k] as const;
    });
    const half = thick / 2;
    const rings = [
      [inset, -half],
      [outline, edge - half],
      [outline, half - edge],
      [inset, half],
    ] as const;
    const front = this.material;
    for (const [ring, z] of [rings[0], rings[3]]) {
      const way = Math.sign(z);
      this.material = z < 0 ? back : front;
      const first = this.next;
      for (const [x, y] of ring) this.add([x, y, z], [0, 0, way]);
      for (const faces of [this.faces, this.coarse]) for (let i = first + 2; i < first + count; i++) faces.push(first, z > 0 ? i - 1 : i, z > 0 ? i : i - 1);
    }
    this.material = front;
    outline.forEach(([x, y], i) => {
      const [bx, by] = outline[(i + 1) % count]!;
      const out = unit([by - y, x - bx, 0]);
      for (const [k, lean] of [[0, -1], [1, 0], [2, 1]] as const)
        this.grid(1, 1, (a, b) => {
          const [ring, z] = rings[k + b]!;
          this.add([...ring[(i + a) % count]!, z], unit([out[0], out[1], lean]));
        });
    });
    return this;
  }

  box(x: number, y: number, z: number, edge = 0.03): this {
    return this.slab([[-x / 2, -y / 2], [x / 2, -y / 2], [x / 2, y / 2], [-x / 2, y / 2]], z, Math.min(edge, z / 3));
  }

  /** A round bar between two points, open at its ends unless they show. */
  rod(from: Vec3, to: Vec3, r: number, r2 = r, steps = 10): this {
    const long = Math.hypot(...minus(to, from));
    return this.in(times(reach(from, to), size(1, 1 / long, 1)), () => this.lathe([[0, 0], [r, 0], [r2, long], [0, long]], steps));
  }

  /** A bar along every side of an outline. */
  frame(outline: Flat, thick: number, deep: number): this {
    outline.forEach(([x, y], i) => {
      const [bx, by] = outline[(i + 1) % outline.length]!;
      this.in(times(move((x + bx) / 2, (y + by) / 2), turn(2, Math.atan2(by - y, bx - x))), () => this.box(Math.hypot(bx - x, by - y) + thick, thick, deep, 0));
    });
    return this;
  }

  /** The crossed blades of a grid fin inside a convex outline, `deep` meters through z. */
  lattice(outline: Flat, apart: number, thick: number, deep: number, lean = TAU / 8): this {
    for (const angle of [lean, -lean]) {
      const [cx, cy] = [Math.cos(angle), Math.sin(angle)];
      const far = Math.max(...outline.map(([x, y]) => Math.abs(y * cx - x * cy)));
      for (let off = -Math.floor(far / apart) * apart; off < far; off += apart) {
        // Where the blade's line enters the outline and where it leaves.
        let [from, to] = [-1e3, 1e3];
        outline.forEach(([x, y], i) => {
          const [bx, by] = outline[(i + 1) % outline.length]!;
          const [nx, ny] = [by - y, x - bx];
          const gap = (x + off * cy) * nx + (y - off * cx) * ny;
          const speed = cx * nx + cy * ny;
          if (speed > 1e-6) to = Math.min(to, gap / speed);
          else if (speed < -1e-6) from = Math.max(from, gap / speed);
        });
        if (to - from > apart / 3) this.in(all(move(-off * cy, off * cx), turn(2, angle), move((from + to) / 2, 0)), () => this.box(to - from, thick, deep, 0));
      }
    }
    return this;
  }
}
