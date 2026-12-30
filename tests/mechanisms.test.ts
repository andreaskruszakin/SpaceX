import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mechanisms } from '../site/src/mechanisms.js';

type Part = Record<string, unknown>;

/** The mechanisms screen as only what the simulation writes into it, so a docking takes no time. */
const screen = (lead?: () => unknown) => {
  const parts = new Map<string, Part>();
  const part = (name: string): Part => {
    if (!parts.has(name)) parts.set(name, {});
    return parts.get(name)!;
  };
  const seats = Array.from({ length: 4 }, () => ({ 'spx-readout': {} as Part, 'spx-icon': {} as Part }));
  let rows: Part[] = [];
  const line = () => {
    const [icon, small] = [{ nextSibling: {} as Part } as Part, {} as Part];
    return { icon, small, querySelector: (name: string) => (name === 'small' ? small : icon) };
  };
  Object.assign(part('.look'), { firstElementChild: { cloneNode: () => ({ cloneNode: line }) }, replaceChildren: (...all: Part[]) => (rows = all), append: (one: Part) => rows.push(one) });
  const display = {
    querySelector: part,
    querySelectorAll: (name: string) => (name === '.seats > div' ? seats.map((seat) => ({ querySelector: (one: 'spx-readout' | 'spx-icon') => seat[one] })) : [{ textContent: '344/16:31:09Z' }, { textContent: 'T+12:28:13' }]),
    addEventListener: () => {},
  };
  const trip = mechanisms(display as unknown as HTMLElement, lead as never);
  trip.show();
  return {
    trip,
    hooks: part('spx-docking-hooks') as { engaged: string; moving: string; wrong: string },
    tile: (name: string) => part(`[data-part=${name}]`).state,
    state: () => part('[slot=state]').value,
    nosecone: () => part('.nosecone spx-readout').value,
    mech: () => part('spx-dock-item[value=mech]').status,
    seats,
    list: () => rows.map((row) => ('icon' in row ? `${((row.icon as Part).nextSibling as Part).data} ${(row.small as Part).textContent}` : row.textContent)),
    view: (value: string) => Object.assign(part('.view'), { value }),
    run(seconds: number, look: () => void = () => {}) {
      for (let i = 0; i < seconds * 20; i++) {
        trip.step(1 / 20);
        if (i % 2 === 0) {
          trip.show();
          look();
        }
      }
      trip.show();
    },
  };
};
const count = (names: string, letter: string) => names.split(' ').filter((name) => name.startsWith(letter)).length;
const clock = (days: number, h: number, m: number, s: number) => ((days * 24 + h) * 60 + m) * 60 + s;

beforeAll(() => vi.stubGlobal('document', { createElement: () => ({}) }));
afterAll(() => vi.unstubAllGlobals());

describe('the mechanisms', () => {
  it('start as the photograph has them', () => {
    const one = screen();
    expect(one.hooks).toMatchObject({ engaged: 'h2 h3 h6 h7 h10 h11 l1 l2 l3 u1 u2', moving: '', wrong: '' });
    expect([one.tile('open'), one.nosecone(), one.mech()]).toEqual(['wrong', 'Held closed', 'degraded']);
    expect(one.list()).toEqual(['Nosecone open switch Fault', 'Docking seal heater Off']);
    expect(one.seats.map((seat) => seat['spx-readout'].value)).toEqual(['79805.00', '75970.00', '75970.00', '79805.00']);
    expect(one.trip.seconds()).toBe(clock(0, 16, 31, 9));
  });

  it('go on by themselves until the craft is docked, and what a motor moves is on its way in between', () => {
    const one = screen();
    const before = new Map<string, string>();
    const leaps: string[] = [];
    const states = new Set<unknown>();
    one.run(60, () => {
      states.add(one.state());
      const now = new Map<string, string>([['open', one.tile('open') as string], ['retracted', one.tile('retracted') as string]]);
      for (const name of Array.from({ length: 12 }, (_, i) => `h${i + 1}`)) now.set(name, one.hooks.moving.split(' ').includes(name) ? 'moving' : one.hooks.engaged.split(' ').includes(name) ? 'yes' : 'no');
      // A new part of the trip starts from its own state, and that is hours later.
      for (const [name, is] of now) if ([before.get(name), is].sort().join() === 'no,yes') leaps.push(`${name} at ${one.state()}`);
      for (const [name, is] of now) before.set(name, is);
    });
    expect([...states]).toEqual(['Free Flight Coast', 'Nosecone Opening', 'Final Approach', 'Soft Capture', 'Ring Retracting', 'Ready to Hook', 'Hard Capture', 'Umbilicals Mating', 'Docked']);
    expect(leaps).toEqual([]);
    expect([count(one.hooks.engaged, 'h'), count(one.hooks.engaged, 'l'), count(one.hooks.engaged, 'u')]).toEqual([12, 3, 2]);
    expect([one.nosecone(), one.mech(), one.list()]).toEqual(['Held open', 'neutral', ['No cautions']]);
  });

  it('close the hooks six at a time', () => {
    const one = screen();
    one.trip.go('hard');
    const together = new Set<number>();
    one.run(12, () => together.add(count(one.hooks.moving, 'h')));
    expect([...together].sort()).toEqual([0, 6]);
  });

  it('wait with the umbilicals while a hook has a bad switch', () => {
    const one = screen();
    one.trip.go('switch');
    one.run(8);
    expect(one.hooks).toMatchObject({ wrong: 'h5', moving: '' });
    expect(count(one.hooks.engaged, 'u')).toBe(0);
    expect([one.mech(), one.list()]).toEqual(['degraded', ['Hook 5 switch Fault']]);
    one.run(14);
    expect([one.hooks.wrong, count(one.hooks.engaged, 'h'), count(one.hooks.engaged, 'u'), one.mech(), one.state()]).toEqual(['', 12, 2, 'neutral', 'Docked']);
  });

  it('turn the seats from nothing to where the photograph has them', () => {
    const one = screen();
    one.trip.go('seats');
    one.trip.show();
    expect(one.seats.map((seat) => seat['spx-readout'].value)).toEqual(['0.00', '0.00', '0.00', '0.00']);
    expect(one.trip.seconds()).toBe(clock(0, 2, 2, 56));
    one.run(6);
    expect(one.seats[0]!['spx-icon'].label).toBe('turning');
    one.run(7);
    expect(one.seats.map((seat) => [seat['spx-readout'].value, seat['spx-icon'].label])).toEqual([['79805.00', 'at rest'], ['75970.00', 'at rest'], ['75970.00', 'at rest'], ['79805.00', 'at rest']]);
  });

  it('fire two parachutes, then four, and right the craft in the water', () => {
    const one = screen();
    one.trip.go('splashdown');
    const seen: string[] = [];
    one.run(24, () => {
      const now = ['drogues', 'mains', 'cut', 'ballast', 'bilge'].filter((name) => one.tile(name) === 'yes').join(' ');
      if (now !== seen.at(-1)) seen.push(now);
    });
    expect(seen).toEqual(['', 'drogues', 'drogues mains', 'drogues mains cut', 'drogues mains cut ballast', 'drogues mains cut', 'drogues mains cut bilge']);
    // Three days after liftoff, so the clock has passed midnight three times.
    expect(one.trip.seconds()).toBe(clock(3, 3, 2, 20));
  });

  it('list every part when someone asks for them', () => {
    const one = screen();
    one.view('all');
    one.trip.show();
    expect(one.list()).toEqual(['Nosecone open switch Fault', 'Docking seal heater Off', 'Nosecone Held closed', 'Capture ring Retracted', 'Hooks 6 of 12 closed', 'Umbilicals Connected', 'Seats At rest', 'Parachutes Packed']);
  });

  it('go where the docking on another display has got to', () => {
    const craft = { state: 'Final Approach', hooks: 0 };
    const one = screen(() => ({ querySelector: (name: string) => (name === '[slot=state]' ? { value: craft.state } : { hooks: craft.hooks }) }));
    one.run(0.1);
    expect([one.nosecone(), one.tile('retracted'), one.hooks.moving], 'found where they are, not on their way there').toEqual(['Held open', 'no', '']);
    Object.assign(craft, { state: 'Contact', hooks: 4 });
    one.run(0.1);
    expect([count(one.hooks.moving, 'h'), count(one.hooks.engaged, 'h')]).toEqual([6, 0]);
    craft.hooks = 9;
    one.run(0.1);
    expect([count(one.hooks.moving, 'h'), count(one.hooks.engaged, 'h')]).toEqual([6, 6]);
    Object.assign(craft, { state: 'Docked', hooks: 12 });
    one.run(6);
    expect([count(one.hooks.engaged, 'h'), count(one.hooks.engaged, 'u')]).toEqual([12, 2]);
    expect(one.trip.seconds(), 'the time is the other display’s').toBeUndefined();
  });
});
