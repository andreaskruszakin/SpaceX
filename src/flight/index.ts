/** The maths behind the instruments. Plain functions, no DOM, so a server or a test can use them. */
export { clock, coordinate, fixed, signed, spokenTime, zulu } from './format.ts';
export { facing, groundTrack, onSphere, type Vec3 } from './geometry.ts';
export { BALL, onBall } from './ball.ts';
export { type Attitude, FOCAL, marks, project, turn } from './projection.ts';
export { arm, type Armable, ARMED_FOR, cancel, disarm, execute, isArmed } from './command.ts';
