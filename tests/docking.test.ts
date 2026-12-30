import { describe, expect, it } from 'vitest';
import { approach } from '../site/src/docking.js';

type Part = Record<string, unknown> & { dataset: Record<string, string>; textContent: string };

/** A docking screen that is only what the approach writes into it, so ninety seconds of flight take no time. */
const screen = () => {
  const parts = new Map<string, Part>();
  const part = (name: string) => {
    if (!parts.has(name)) parts.set(name, { dataset: {}, textContent: name === '[slot=clock]' ? '02/22:41:10Z' : '' });
    return parts.get(name)!;
  };
  const limits = ['closing', 'drift', 'offset', 'angle', 'turning'].map((limit) => ({ dataset: { limit }, value: '', met: false }));
  const pads = [{ disabled: false }, { disabled: false }];
  const hears: Record<string, (event: unknown) => void> = {};
  const flight = approach({
    querySelector: part,
    querySelectorAll: (name: string) => (name === '[data-limit]' ? limits : pads),
    addEventListener: (name: string, listener: (event: unknown) => void) => (hears[name] = listener),
  } as unknown as HTMLElement);
  const camera = part('spx-docking-camera') as unknown as Record<'range' | 'right' | 'up' | 'yaw', number> & { marks: string };
  return {
    camera,
    limits,
    pads,
    view: part('spx-forward-view') as unknown as Record<'rangeRate' | 'targetRight' | 'targetUp', number | undefined>,
    ring: part('spx-docking-ring'),
    hold: part('[data-command=hold]'),
    retreat: part('[data-command=retreat]'),
    alert: part('spx-alert'),
    state: () => part('[slot=state]').value,
    mode: () => part('spx-readout[slot=mode]').value,
    fly(seconds: number) {
      for (let i = 0; i < seconds * 30; i++) flight.step(1 / 30);
      flight.show();
    },
    press: (axis: string, way: 1 | -1, size = 'large', times = 1) => {
      for (let i = 0; i < times; i++) hears.pulse!({ detail: { axis, way, size } });
    },
    send: (command: string) => hears.execute!({ target: { dataset: { command } } }),
  };
};

describe('an approach that nobody touches', () => {
  it('gets to the station inside every limit, and closes the twelve hooks', () => {
    const docking = screen();
    docking.fly(1);
    expect(docking.state()).toBe('Final Approach');
    expect(docking.camera.marks).toBe('target');
    docking.fly(40);
    expect(docking.camera.range).toBeLessThan(10);
    expect(docking.camera.marks).toBe('guides');
    docking.fly(80);
    expect(docking.state()).toBe('Docked');
    expect(docking.ring).toMatchObject({ state: 'latched', hooks: 12 });
    // What the contact was like stays on the screen, so a limit never says 0.00 where at least 0.05 was asked for.
    expect(docking.limits.every(({ met }) => met)).toBe(true);
    expect(Number(docking.limits[0]!.value)).toBeGreaterThanOrEqual(0.05);
    expect(docking.hold.textContent).toBe('Undock');
    expect([docking.retreat.disabled, ...docking.pads.map(({ disabled }) => disabled)]).toEqual([true, true, true]);
  });

  it('undocks, backs off to where it began, and waits there', () => {
    const docking = screen();
    docking.fly(120);
    docking.send('hold');
    docking.fly(1);
    expect(docking.state()).toBe('Undocking');
    expect(docking.hold.running).toBe(true);
    docking.fly(90);
    expect(docking.state()).toBe('Hold');
    expect(Math.abs(docking.camera.range - 19.82)).toBeLessThan(0.3);
    expect(docking.hold.textContent).toBe('Resume');
  });

  it('holds when it is told to, says so while it stops, and goes on', () => {
    const docking = screen();
    docking.fly(20);
    docking.send('hold');
    docking.fly(0.5);
    expect(docking.hold).toMatchObject({ running: true, textContent: 'Hold' });
    docking.fly(9);
    const { range } = docking.camera;
    expect(docking.hold).toMatchObject({ running: false, textContent: 'Resume' });
    docking.fly(10);
    expect(Math.abs(docking.camera.range - range)).toBeLessThan(0.2);
    docking.send('hold');
    docking.fly(10);
    expect(docking.camera.range).toBeLessThan(range - 1);
  });
});

describe('a hand on the controls', () => {
  it('takes over at the first press, and the blue ring goes the way the craft does', () => {
    const docking = screen();
    docking.fly(4);
    expect(docking.mode()).toBe('Automatic');
    docking.press('right', 1);
    docking.fly(0.1);
    expect(docking.mode()).toBe('By hand');
    expect(docking.view.targetRight).toBeGreaterThan(10);
    docking.press('right', -1, 'large', 2);
    docking.fly(0.1);
    expect(docking.view.targetRight).toBeLessThan(-10);
  });

  it('is told why a contact was refused, and is backed off to 5 m', () => {
    const docking = screen();
    docking.fly(80);
    docking.press('forward', 1, 'large', 2);
    docking.fly(6);
    expect(docking.alert).toMatchObject({ status: 'warning', hidden: false });
    expect(docking.alert.textContent).toMatch(/^No capture: too fast, at 0\.\d\d m\/s$/);
    docking.fly(40);
    expect(Math.abs(docking.camera.range - 5)).toBeLessThan(0.3);
    expect(docking.ring).toMatchObject({ state: 'open', hooks: 0 });
    docking.send('hold');
    expect(docking.alert.hidden).toBe(true);
  });

  it.each([
    ['right', 'Left the corridor', 4],
    ['yaw', 'Turned too far', 6],
  ])('is stopped when it goes too far: %s', (axis, words, times) => {
    const docking = screen();
    docking.fly(2);
    docking.press(axis, 1, 'large', times);
    docking.fly(30);
    expect(docking.alert).toMatchObject({ status: 'caution', textContent: words });
    expect(docking.state()).toBe('Hold');
    expect(docking.mode()).toBe('Automatic');
  });

  it('does nothing once the hooks close', () => {
    const docking = screen();
    docking.fly(120);
    docking.press('forward', -1, 'large', 5);
    docking.fly(5);
    expect(docking.camera.range).toBe(0);
    expect(docking.state()).toBe('Docked');
  });
});
