import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { arm, ARMED_FOR, cancel, disarm, execute, isArmed, type Armable } from '../src/flight/index.ts';

const command = () => {
  const log: string[] = [];
  const it: Armable & { log: string[] } = {
    log,
    armed: false,
    confirm() {
      it.armed = false;
      log.push('sent');
    },
    release() {
      it.armed = false;
      log.push('released');
    },
  };
  return it;
};

describe('a command in two steps', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    cancel();
    vi.useRealTimers();
  });

  it('waits after the first step and is sent once by the second', () => {
    const burn = command();
    arm(burn);
    expect([burn.armed, isArmed(), burn.log]).toEqual([true, true, []]);
    expect(execute()).toBe(true);
    expect(burn.log).toEqual(['sent']);
    expect(execute()).toBe(false);
    expect(burn.log).toEqual(['sent']);
  });
  it('lets the first go when a second is armed, so Execute never sends the wrong one', () => {
    const [burn, vent] = [command(), command()];
    arm(burn);
    arm(vent);
    execute();
    expect([burn.log, vent.log]).toEqual([['released'], ['sent']]);
  });
  it('lets go by itself after 30 seconds', () => {
    const burn = command();
    arm(burn);
    vi.advanceTimersByTime(ARMED_FOR - 1);
    expect(isArmed()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(burn.log).toEqual(['released']);
    expect(execute()).toBe(false);
  });
  it('starts the 30 seconds again for the next command', () => {
    const [burn, vent] = [command(), command()];
    arm(burn);
    vi.advanceTimersByTime(ARMED_FOR - 1000);
    arm(vent);
    vi.advanceTimersByTime(2000);
    expect(vent.armed).toBe(true);
  });
  it('only lets go of the command that is waiting', () => {
    const [burn, vent] = [command(), command()];
    arm(burn);
    disarm(vent);
    expect(burn.armed).toBe(true);
    disarm(burn);
    expect(isArmed()).toBe(false);
  });
});
