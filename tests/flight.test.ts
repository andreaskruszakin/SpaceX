import { describe, expect, it } from 'vitest';
import { clock, coordinate, facing, fixed, groundTrack, marks, onSphere, project, signed, spokenTime, turn, zulu } from '../src/flight/index.ts';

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
  it('lands the photographed figures within 24 px', () => {
    // discovery9: yaw −48.0, pitch 5.9, roll 4.3. The figure 20 sits 397 px above the center line of the ring.
    const [, y = 0] = project(0, 20 - 5.9, 4.3) ?? [];
    expect(Math.abs(Math.abs(y) - 400)).toBeLessThan(24);
  });
  it('marks every step in view and nothing outside', () => expect(marks(-48, 10, 4)).toEqual([-56, -52, -48, -44, -40]));
  it('turns the asked place to the viewer', () => {
    const [x, y, z] = facing(21.2, 18.3, 30)(onSphere(21.2, 18.3));
    expect([x, y, z].map((v) => Math.round(v * 1e6) / 1e6 + 0)).toEqual([0, 0, 1]);
  });
});
