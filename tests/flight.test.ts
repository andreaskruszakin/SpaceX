import { describe, expect, it } from 'vitest';
import { type Attitude, BALL, clock, coordinate, facing, fixed, groundTrack, marks, onBall, onSphere, project, signed, spokenTime, turn, zulu } from '../src/flight/index.ts';

describe('numbers', () => {
  it('uses a true minus sign and never a negative zero', () => {
    expect(fixed(-3.14, 1)).toBe('−3.1');
    expect(fixed(-0.04, 1)).toBe('0.0');
    expect(fixed(12345.6)).toBe('12346');
  });
  it('adds a plus where the sign is the point', () => {
    expect(signed(12)).toBe('+12');
    expect(signed(0)).toBe('0');
    expect(signed(-9)).toBe('−9');
  });
});

describe('time', () => {
  it('writes a clock as the displays do', () => {
    expect(clock(5091)).toBe('01:24:51');
    expect(clock(-5091)).toBe('01:24:51');
    expect(clock(3279)).toBe('54:39');
    expect(clock(1377, true)).toBe('00:22:57');
    expect(clock(0)).toBe('00:00');
    expect(clock(400 * 3600)).toBe('400:00:00');
  });
  it('says a time in words', () => {
    expect(spokenTime(5091)).toBe('1 hour 24 minutes 51 seconds');
    expect(spokenTime(61)).toBe('1 minute 1 second');
    expect(spokenTime(0)).toBe('0 seconds');
  });
  it('counts the day of the year from 1, in a leap year too', () => {
    expect(zulu(new Date('2021-03-20T14:50:03Z'))).toBe('79/14:50:03Z');
    expect(zulu(new Date('2024-12-31T23:59:59Z'))).toBe('366/23:59:59Z');
    expect(zulu(new Date('2021-01-01T00:00:00Z'))).toBe('1/00:00:00Z');
  });
});

describe('places', () => {
  it('writes degrees and decimal minutes', () => {
    expect(coordinate(28.25, 'latitude')).toBe('28° 15.00′ N');
    expect(coordinate(-80.25, 'longitude')).toBe('80° 15.00′ W');
    expect(coordinate(0, 'latitude')).toBe('0° 0.00′ N');
  });
  it('carries sixty minutes into the next degree', () => expect(coordinate(27.99999, 'latitude')).toBe('28° 0.00′ N'));
  it('reaches the inclination and no further', () => {
    expect(groundTrack(51.62, 0, 90).latitude).toBeCloseTo(51.62, 5);
    for (let at = 0; at < 720; at += 7) expect(Math.abs(groundTrack(51.62, -82, at).latitude)).toBeLessThanOrEqual(51.6200001);
  });
  it('slips west by the turn of the Earth on every orbit', () => {
    const slip = turn(groundTrack(51.62, 0, 0).longitude, groundTrack(51.62, 0, 360).longitude);
    expect(slip).toBeCloseTo(-23.19, 1);
  });
});

describe('the camera of the Forward View', () => {
  it('goes the short way round north', () => {
    expect(turn(350, 10)).toBe(20);
    expect(turn(10, 350)).toBe(-20);
    expect(turn(-170, 170)).toBe(-20);
  });
  it('puts straight ahead in the middle and refuses what is behind', () => {
    const [x, y] = project(0, 0) ?? [1, 1];
    expect(Math.abs(x) + Math.abs(y)).toBeCloseTo(0);
    expect(project(120, 0)).toBeUndefined();
  });
  it('tilts the world left when the craft rolls right', () => {
    const [, y = 0] = project(10, 0, 20) ?? [];
    expect(y).toBeLessThan(0);
  });
  it('marks every step in view and nothing outside', () => expect(marks(-48, 10, 4)).toEqual([-56, -52, -48, -44, -40]));
  it('turns the asked place to the viewer', () => {
    const [x, y, z] = facing(21.2, 18.3, 30)(onSphere(21.2, 18.3));
    expect([x, y, z].map((v) => Math.round(v * 1e6) / 1e6 + 0)).toEqual([0, 0, 1]);
  });
});

/**
 * Every figure we could read on the attitude ball in two photographs: where it stands in the picture, and the pitch and yaw
 * it marks. `lay` takes a ball radius to pixels of the picture: its center, its width, its height and how it leans.
 */
const BALLS: { photo: string; at: Attitude; radius: number; lay: [cx: number, cy: number, sx: number, sy: number, a: number, b: number]; figures: [x: number, y: number, pitch: number, yaw: number][] }[] = [
  {
    photo: 'discovery9',
    at: { pitch: 5.9, yaw: -48, roll: 4.3 },
    radius: 102.5,
    lay: [463.9, 845.6, 107.7, 105.8, 1.2, 0.5],
    figures: [[440, 778, 60, -45], [481, 777, 45, -30], [426, 809, 45, -60], [405, 793, 75, -60], [383, 795, 105, -60], [436, 838, 15, -60], [500, 826, 15, -30], [436, 870, -15, -60], [500, 881, -15, -30], [424, 896, -45, -60], [406, 908, -75, -60], [437, 924, -60, -45], [478, 926, -45, -30], [462, 809, 30, -45], [461, 898, -30, -45], [541, 793, 30, 0]],
  },
  {
    photo: 'discovery16',
    at: { pitch: 101.3, yaw: 30.4, roll: 45.5 },
    radius: 490,
    lay: [688, 598.1, 513.7, 493.6, -32.8, -18.8],
    figures: [[440, 212, 165, 30], [495, 380, 135, 30], [660, 575, 105, 30], [880, 730, 75, 30], [1070, 780, 45, 30], [730, 180, 165, 60], [775, 270, 135, 60], [868, 380, 105, 60], [990, 468, 75, 60], [1090, 505, 45, 60], [600, 242, 150, 45], [700, 395, 120, 45], [235, 455, 150, 0], [360, 685, 120, 0], [585, 890, 90, 0], [1030, 635, 60, 45], [1150, 640, 30, 45]],
  },
];

describe('the attitude ball', () => {
  it.each(BALLS)('puts every figure where $photo has it, within 2.5 px', ({ at, radius, lay: [cx, cy, sx, sy, a, b], figures }) => {
    for (const [x, y, pitch, yaw] of figures) {
      const [across = NaN, down = NaN] = onBall(pitch, yaw, at)?.map((v) => v / BALL.radius) ?? [];
      const off = (Math.hypot(cx + across * sx - down * a - x, cy + down * sy + across * b - y) / radius) * BALL.seen;
      expect(off, `${pitch}, ${yaw}`).toBeLessThan(2.5);
    }
  });
  it('looks straight at its own attitude', () => {
    const [x = 1, y = 1] = onBall(101.3, 30.4, { pitch: 101.3, yaw: 30.4, roll: 45.5 }) ?? [];
    expect(Math.hypot(x, y)).toBeCloseTo(0);
  });
  it('hides the far side', () => expect(onBall(180, 0, { pitch: 0, yaw: 0, roll: 0 })).toBeUndefined());
});
