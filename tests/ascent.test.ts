import { describe, expect, it } from 'vitest';
import { ascent } from '../site/src/ascent.js';

type Part = Record<string, unknown> & { textContent: string };

/** An ascent screen that is only what the flight writes into it, so nine minutes take no time. */
const screen = (clock = '113/09:51:16Z') => {
  const parts = new Map<string, Part>();
  const part = (name: string) => {
    if (!parts.has(name)) parts.set(name, { textContent: name === '[slot=clock]' ? clock : '' });
    return parts.get(name)!;
  };
  const flight = ascent({ querySelector: part } as unknown as HTMLElement);
  flight.show();
  return {
    flight,
    view: part('spx-forward-view') as unknown as Record<string, number>,
    read: () => [part('spx-tape[label=Velocity]').value, part('spx-tape[label=Altitude]').value, part('spx-gauge[label=Acceleration]').value] as [number, number, number],
    gauge: part('spx-gauge[label=Acceleration]'),
    engines: part('spx-engines'),
    thrusters: part('spx-thrusters'),
    alert: part('spx-alert'),
    state: () => part('[slot=state]').value,
    fly(seconds: number, most: (now: [number, number, number]) => void = () => {}) {
      for (let i = 0; i < seconds * 20; i++) {
        flight.step(1 / 20);
        if (i % 4 === 0) {
          flight.show();
          most(this.read());
        }
      }
      flight.show();
    },
  };
};

const round = (value: number, digits = 1) => Number(value.toFixed(digits));

describe('the ascent of Crew-2', () => {
  it('starts at the moment of the photograph and says what the photograph says', () => {
    const one = screen();
    expect(one.read()).toEqual([1256, 48.37, 3.25]);
    expect(one.gauge).toMatchObject({ target: 3.35, targetName: 'Stage 1 Peak' });
    expect(['pitch', 'yaw', 'roll', 'pitchError', 'yawError', 'rollError', 'pitchRate', 'yawRate', 'rollRate'].map((name) => round(one.view[name]!))).toEqual([41.7, -11.3, -176.8, 0.2, -0.1, 0.5, -0.7, -0.6, -0.2]);
    expect(['targetRight', 'targetUp', 'sunRight', 'sunUp'].map((name) => round(one.view[name]!, 0))).toEqual([-5, 12, 20, 29]);
    expect(one.state()).toBe('Stage 1B');
    expect(one.engines).toMatchObject({ stage: 'falcon-9', firing: 'all' });
    expect(one.thrusters).toMatchObject({ off: 'all', escape: 'ready' });
  });

  it('stands on the pad until it lifts off', () => {
    const one = screen('113/09:48:52Z');
    expect(one.state()).toBe('Countdown');
    expect(one.read()).toEqual([0, 0, 1]);
    expect(one.engines.firing).toBe('');
    one.fly(8);
    expect(one.engines.firing).toBe('all');
    expect(one.read()).toEqual([0, 0, 1]);
    one.fly(3);
    expect(one.state()).toBe('Stage 1A');
    expect(one.read()[0]).toBeGreaterThan(0);
  });

  it('keeps the timeline: the speed of sound, the two stages, and an orbit', () => {
    const one = screen('113/09:49:02Z');
    one.fly(69);
    expect(one.read()[0]).toBeGreaterThan(285);
    expect(one.read()[0]).toBeLessThan(315);
    one.fly(88);
    expect([one.state(), one.engines.firing, one.read()[2]]).toEqual(['Stage 2A', '', 0]);
    one.fly(11);
    expect(one.engines).toMatchObject({ stage: 'falcon-9-upper', firing: 'all' });
    expect(one.gauge.targetName).toBe('Stage 2 Peak');
    let most = 0;
    one.fly(359.5, ([, , felt]) => (most = Math.max(most, felt)));
    expect(most).toBeCloseTo(4.2, 1);
    expect(one.state()).toBe('Orbit Insertion');
    // 7,784 m/s round the Earth is 7,494 over the ground that turns under it, and at 200 km that is a circle.
    const [speed, height, felt] = one.read();
    expect(Math.abs(speed - 7494)).toBeLessThan(10);
    expect(height).toBeCloseTo(200, 0);
    expect(felt).toBe(0);
    one.fly(191);
    expect(one.state()).toBe('Dragon Separation');
    expect(one.thrusters).toMatchObject({ off: '', escape: undefined });
    expect(one.thrusters.firing).not.toBe('');
  });

  it('never jumps: what the crew feels and how high they are change step by step', () => {
    const one = screen('113/09:49:00Z');
    let last = one.read();
    one.fly(540, (now) => {
      expect(Math.abs(now[0] - last[0])).toBeLessThan(12);
      expect(Math.abs(now[1] - last[1])).toBeLessThan(0.45);
      last = now;
    });
  });
});

describe('an escape', () => {
  for (const [from, clock] of [['the pad', '113/09:49:00Z'], ['the thickest air', '113/09:50:04Z'], ['the first stage', '113/09:51:16Z'], ['the second stage', '113/09:53:42Z']] as const) {
    it(`from ${from} brings the craft down to the sea`, () => {
      const one = screen(clock);
      one.flight.escape();
      one.fly(2);
      expect(one.state()).toBe('Launch Escape');
      expect(one.engines.firing).toBe('');
      expect(one.thrusters.escape).toBe('firing');
      expect(one.alert).toMatchObject({ hidden: false, status: 'warning' });
      const seen = new Set<unknown>();
      let highest = 0;
      let slowest = Infinity;
      one.fly(1500, ([speed, height]) => {
        seen.add(one.state());
        highest = Math.max(highest, height);
        if (one.state() === 'Main Parachutes') slowest = Math.min(slowest, speed);
      });
      expect([...seen].slice(-3)).toEqual(['Drogue Parachutes', 'Main Parachutes', 'Splashdown']);
      expect(highest).toBeGreaterThan(1.5);
      expect(slowest).toBeLessThan(9);
      expect(one.read()).toEqual([0, 0, 1]);
      one.flight.go(-10);
      one.flight.show();
      expect(one.state()).toBe('Countdown');
      expect(one.alert.hidden).toBe(true);
    });
  }

  it('is over once the craft is in orbit', () => {
    const one = screen('113/09:58:00Z');
    one.flight.escape();
    one.fly(1);
    expect(one.state()).toBe('Orbit Insertion');
  });
});
