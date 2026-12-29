/**
 * What the Forward View draws, worked out from one photograph with every number on it readable: pitch 5.9°, yaw −48.0°,
 * roll 4.3°. The yaw figures −64 to −28 and the pitch figures 20 and −8 all land within 24 px of a pinhole camera with a
 * focal length of 1600 display px, so that is the camera here.
 */
export const FOCAL = 1600;

const RAD = Math.PI / 180;

export interface Attitude {
  /** Degrees above the horizon. */
  pitch: number;
  /** Degrees to the right of the reference. */
  yaw: number;
  /** Degrees clockwise. */
  roll: number;
}

/** The shortest way round from one heading to another, −180 to 180. */
export const turn = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180;

/**
 * Where a direction `right` and `up` of straight ahead falls, in display px from the center with y down. The view turns
 * against the craft, so a roll to the right tilts the world to the left. `undefined` when it is behind you.
 */
export const project = (right: number, up: number, roll = 0): [number, number] | undefined => {
  if (Math.abs(right) >= 89 || Math.abs(up) >= 89) return undefined;
  const x = FOCAL * Math.tan(right * RAD);
  const y = -FOCAL * Math.tan(up * RAD);
  const [s, k] = [Math.sin(-roll * RAD), Math.cos(-roll * RAD)];
  return [x * k - y * s, x * s + y * k];
};

/** Every multiple of `step` a scale shows when it is centered on `at` and `half` degrees wide each way. */
export const marks = (at: number, half: number, step: number, offset = 0): number[] => {
  const out: number[] = [];
  for (let n = Math.ceil((at - half - offset) / step); n * step + offset <= at + half; n++) out.push(n * step + offset);
  return out;
};
