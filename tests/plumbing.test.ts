import { describe, expect, it } from 'vitest';
import { HELD, pipes, plumbing } from '../site/src/plumbing.js';

const TANKS = [1, 2, 3] as const;
type Side = 'ox' | 'fuel';

/** The pipes at one of their moments, run without a page, so a burn takes no time. */
const at = (moment?: string) => {
  const one = plumbing();
  one.go(moment);
  return {
    ...one,
    run(seconds: number, look: () => void = () => {}, led?: { doing: string; firing: boolean }) {
      for (let i = 0; i < Math.round(seconds * 20); i++) {
        one.step(1 / 20, led);
        look();
      }
    },
    tanks: (side: Side = 'ox') => TANKS.map((i) => one.now[side].tanks[i]!),
    pipes: (side: Side = 'ox') => pipes(one.now, side),
    outlets: (side: Side = 'ox') => TANKS.map((i) => one.valve(`${side}-${i}-out`)),
  };
};

describe('the pipes', () => {
  it('start as the photograph has them, and nothing moves', () => {
    const { now, valve, outlets, pipes } = at();
    expect(['ox-supply', 'ox-1-in', 'fuel-3-in', 'ox-purge-1-in', 'fuel-escape'].map(valve)).toEqual(Array(5).fill('open'));
    expect([...outlets(), ...outlets('fuel'), valve('ox-purge-2-out')]).toEqual(Array(7).fill('closed'));
    expect([now.ox.feed, now.fuel.feed]).toEqual([HELD, HELD]);
    expect(Object.values(pipes()).every(({ flow, empty = '' }) => !flow && !empty)).toBe(true);
  });

  it('go on to a burn by themselves, and back', () => {
    const one = at();
    const said = new Set<string>();
    one.run(24, () => said.add(one.now.doing));
    expect([...said]).toEqual(['Free Flight Coast', 'Burn Preparation', 'Phasing Burn']);
    expect(one.now.doing).toBe('Free Flight Coast');
    expect(one.outlets()).toEqual(['closed', 'closed', 'closed']);
  });

  it('let a tank give only after its valve has gone all the way', () => {
    const one = at('burn');
    one.run(0.5);
    expect(one.outlets()).toEqual(['moving', 'moving', 'moving']);
    expect(one.tanks().some(({ out }) => out)).toBe(false);
    one.run(4);
    expect(one.outlets()).toEqual(['open', 'open', 'open']);
    expect(one.pipes().outlets).toEqual({ flow: '1 2 5', empty: '' });
    expect(one.pipes().purge.flow).toBe('');
  });

  it('keep every tank inside its limits through a burn, with helium in the place of what leaves', () => {
    const one = at('burn');
    const { helium } = one.now.ox;
    one.run(20, () => {
      for (const { pressure } of [...one.tanks(), ...one.tanks('fuel')]) expect(pressure).toBeGreaterThan(200);
      expect(one.now.ox.behind).toBeGreaterThanOrEqual(242);
      expect(one.now.ox.behind).toBeLessThanOrEqual(248);
    });
    expect(one.now.ox.helium).toBeLessThan(helium);
    expect(one.tanks()[0]!.level).toBeLessThan(94);
  });

  it('never let anything run uphill', () => {
    for (const moment of ['burn', 'stuck', 'leak', 'escape']) {
      const one = at(moment);
      one.run(25, () => {
        for (const side of ['ox', 'fuel'] as const) {
          const { behind, feed, flow, purges, lines } = one.now[side];
          if (flow > 0) expect(behind, `${moment}, helium`).toBeGreaterThan(feed - 1);
          for (const purge of Object.values(purges)) if (purge.passing && !one.now.burning) expect(feed, `${moment}, purge`).toBeGreaterThan(lines - 1);
        }
      });
    }
  });
});

describe('what a person sends', () => {
  it('cuts the thrusters off when they close all three outlets, and the burn leaves them closed', () => {
    const one = at('burn');
    one.run(5);
    for (const i of TANKS) one.send(`ox-${i}-out`);
    one.run(3);
    expect(one.outlets()).toEqual(['closed', 'closed', 'closed']);
    expect(one.now.ox.lines).toBeLessThan(200);
    expect(one.now.fuel.lines).toBeGreaterThan(200);
    one.run(6);
    expect(one.outlets()).toEqual(['closed', 'closed', 'closed']);
    expect(one.pipes().outlets).toEqual({ flow: '', empty: 'all' });
  });

  it('starves the tanks when they close the supply', () => {
    const one = at('burn');
    one.run(4);
    one.send('ox-supply');
    one.run(9);
    expect(one.pipes().helium.flow).toBe('');
    expect(one.tanks().every(({ pressure }) => pressure < 200)).toBe(true);
    expect(one.tanks('fuel').every(({ pressure }) => pressure > 200)).toBe(true);
  });

  it('is done once: a valve on its way takes no second order', () => {
    const one = at();
    one.send('ox-2-in');
    one.send('ox-2-in');
    expect([one.valve('ox-2-in'), one.going('ox-2-in')]).toEqual(['moving', 'closed']);
    one.run(2);
    expect(one.valve('ox-2-in')).toBe('closed');
  });

  it('is left out where there is nothing to command', () => {
    const one = at();
    for (const part of ['helium-cross', 'ox-check', 'ox-2', 'nobody']) expect(() => one.send(part)).not.toThrow();
    expect(one.valve('ox-check')).toBeUndefined();
  });
});

describe('the check valve of CRS-2', () => {
  it('is freed by the third pulse, and the tanks fill', () => {
    const one = at('stuck');
    one.run(6);
    expect(one.now.ox).toMatchObject({ stuck: 3, feed: 118 });
    expect(one.pipes()).toMatchObject({ checked: { empty: '2' }, inlets: { empty: 'all' } });
    let most = 0;
    one.run(6, () => (most = Math.max(most, one.now.ox.behind)));
    expect(most, 'pressure is built up before the valve').toBeGreaterThan(280);
    expect(one.now.ox.stuck).toBe(1);
    one.run(9);
    expect(one.now.ox.stuck).toBe(0);
    expect(one.tanks().every(({ pressure }) => pressure > 240)).toBe(true);
    expect(one.now.doing).toBe('Free Flight Coast');
  });

  it('is left to somebody who sends the pulses, and a pulse that runs takes no second one', () => {
    const one = at('stuck');
    one.send('ox-regulator');
    one.send('ox-regulator');
    one.run(1.5);
    expect(one.now.ox.stuck).toBe(2);
    one.run(16);
    expect(one.now.ox.stuck, 'the screen sends none of its own').toBe(2);
    for (let i = 0; i < 2; i++) {
      one.send('ox-regulator');
      one.run(1.5);
    }
    expect(one.now.ox.stuck).toBe(0);
  });
});

describe('a leak', () => {
  it('is cut off by itself, and the other tanks get their pressure back', () => {
    const one = at('leak');
    one.run(8);
    expect(one.tanks()[1]!.pressure).toBeLessThan(200);
    one.run(7);
    expect([one.valve('ox-2-in'), one.valve('ox-2-out')]).toEqual(['closed', 'closed']);
    expect(one.tanks()[0]!.pressure).toBeGreaterThan(240);
    expect(one.pipes().inlets.flow).toBe('');
  });

  it('can be cut off sooner by hand', () => {
    const one = at('leak');
    one.run(1);
    one.send('ox-2-in');
    one.run(2);
    expect(one.valve('ox-2-in')).toBe('closed');
    const before = one.now.ox.helium;
    one.run(10);
    expect(before - one.now.ox.helium).toBeLessThan(20);
  });
});

describe('an escape', () => {
  it('opens the way to the escape engines, and empties the tanks a third in eight seconds', () => {
    const one = at('escape');
    one.run(1);
    expect([one.now.doing, one.pipes().helium.flow]).toEqual(['Stage 1B', '']);
    one.run(4);
    expect(one.now.doing).toBe('Launch Escape');
    expect(one.pipes().helium.flow).toBe('1 2');
    expect(one.pipes().outlets.flow, 'the thrusters get nothing').toBe('');
    one.run(6);
    expect(one.now.doing).toBe('Escape Coast');
    expect(one.tanks()[0]!.level).toBeLessThan(60);
    expect(one.tanks()[0]!.level).toBeGreaterThan(40);
  });
});

describe('beside a display that flies', () => {
  const flying = { doing: 'Final Approach', firing: true };

  it('has its valves open, and says what that one says', () => {
    const one = at();
    one.run(0.1, undefined, flying);
    expect(one.now.doing).toBe('Final Approach');
    expect(one.outlets()).toEqual(['open', 'open', 'open']);
  });

  it('uses up what a thruster would, and not what a film of one would', () => {
    const one = at();
    one.run(60, undefined, flying);
    expect(94 - one.tanks()[0]!.level).toBeGreaterThan(0.2);
    expect(94 - one.tanks()[0]!.level).toBeLessThan(2);
  });

  it('keeps a valve closed that somebody closed', () => {
    const one = at();
    one.run(1, undefined, flying);
    one.send('fuel-1-out');
    one.run(4, undefined, flying);
    expect(one.outlets('fuel')).toEqual(['closed', 'open', 'open']);
  });
});
