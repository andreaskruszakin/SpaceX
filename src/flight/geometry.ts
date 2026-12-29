/** Geometry the instruments share. Angles are degrees, clockwise from twelve o'clock, like a clock face. */

const RAD = Math.PI / 180;

export const polar = (cx: number, cy: number, r: number, degrees: number): [number, number] => [cx + r * Math.sin(degrees * RAD), cy - r * Math.cos(degrees * RAD)];

const n = (value: number) => Number(value.toFixed(2));

/** An SVG path along a circle from one angle to another, clockwise. */
export const arc = (cx: number, cy: number, r: number, from: number, to: number): string => {
  const [x0, y0] = polar(cx, cy, r, from);
  const [x1, y1] = polar(cx, cy, r, to);
  return `M${n(x0)} ${n(y0)}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${n(x1)} ${n(y1)}`;
};

/** A band between two radii. */
export const band = (cx: number, cy: number, inner: number, outer: number, from: number, to: number): string => {
  const [x, y] = polar(cx, cy, inner, to);
  return `${arc(cx, cy, outer, from, to)}L${n(x)} ${n(y)}${arc(cx, cy, inner, to, from).replace(/^M[^A]+/, '')}Z`;
};

export type Vec3 = readonly [number, number, number];

/** A point on a unit sphere: x to the right, y up, z towards the viewer at latitude 0, longitude 0. */
export const onSphere = (latitude: number, longitude: number): Vec3 => {
  const la = latitude * RAD;
  const lo = longitude * RAD;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
};

/** Turns a sphere so that `latitude`, `longitude` faces the viewer, then rolls it clockwise. */
export const facing =
  (latitude: number, longitude: number, roll = 0) =>
  ([x, y, z]: Vec3): Vec3 => {
    const [sl, cl] = [Math.sin(longitude * RAD), Math.cos(longitude * RAD)];
    const [sp, cp] = [Math.sin(latitude * RAD), Math.cos(latitude * RAD)];
    const [sr, cr] = [Math.sin(roll * RAD), Math.cos(roll * RAD)];
    const x1 = x * cl - z * sl;
    const z1 = x * sl + z * cl;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    return [x1 * cr + y2 * sr, -x1 * sr + y2 * cr, z2];
  };

/** Latitude and longitude under a circular orbit, `degrees` after it crosses the equator going north. */
export const groundTrack = (inclination: number, node: number, degrees: number, periodMinutes = 92.5): { latitude: number; longitude: number } => {
  const a = degrees * RAD;
  const i = inclination * RAD;
  const latitude = Math.asin(Math.sin(i) * Math.sin(a)) / RAD;
  const along = Math.atan2(Math.cos(i) * Math.sin(a), Math.cos(a)) / RAD;
  // The Earth turns 360° in 1436 minutes, so the track slips west while the craft goes round.
  const turned = (degrees / 360) * periodMinutes * (360 / 1436);
  const longitude = ((((node + along - turned + 180) % 360) + 360) % 360) - 180;
  return { latitude, longitude };
};
