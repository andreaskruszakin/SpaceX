import type { Attitude } from './projection.ts';

const RAD = Math.PI / 180;

/** The dark ring covers the edge of the ball, so less of it shows than there is. Both in display px. */
export const BALL = { seen: 102.5, radius: 107 } as const;

/** How far away the eye is, in ball radii. */
const EYE = 5.7;
const SCALE = BALL.radius * Math.sqrt(EYE * EYE - 1);

/**
 * Where a pitch and a yaw fall on the attitude ball, in display px from its center with y down. `undefined` when they are
 * on the far side.
 *
 * The ball is the kind Apollo flew with: its poles are at the sides. Pitch goes all the way round, −180° to 180°, and yaw
 * is how far you are from the circle halfway between the poles, −90° to 90°. Two photographs with their attitude in
 * figures on the same screen, 5.9° / −48.0° / 4.3° and 101.3° / 30.4° / 45.5°, show 33 figures on the ball. This puts them
 * all within 2.3 px, and half of them within 0.9 px. tests/flight.test.ts has the readings.
 */
export const onBall = (pitch: number, yaw: number, at: Attitude): [number, number] | undefined => {
  const p = (pitch - at.pitch) * RAD;
  const y = yaw * RAD;
  const face = at.yaw * RAD;
  const roll = at.roll * RAD;
  const ahead = Math.cos(y) * Math.cos(p);
  const right = Math.sin(y) * Math.cos(face) - ahead * Math.sin(face);
  const up = Math.cos(y) * Math.sin(p);
  const near = Math.sin(y) * Math.sin(face) + ahead * Math.cos(face);
  if (near < 1 / EYE) return undefined;
  const k = SCALE / (EYE - near);
  return [k * (right * Math.cos(roll) - up * Math.sin(roll)), -k * (right * Math.sin(roll) + up * Math.cos(roll))];
};
