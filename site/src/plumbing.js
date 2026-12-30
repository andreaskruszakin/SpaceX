// What happens inside the pipes of the propulsion screen: helium pushes on six tanks, valves let it, and a check valve can stick. It
// knows nothing of a page. Pressures are in psia and the time is quick: seconds here where the craft takes minutes.

/** Each half has its own helium, its own tanks and what is in them. */
export const SIDES = { ox: 'Oxidizer', fuel: 'Fuel' };
const TANKS = [1, 2, 3];
const PURGES = [1, 2];
/** The Space Shuttle's regulators held 242 to 248 psi, its alarm went off with a tank under 200 or over 300, and a relief valve opened at 324. */
export const HELD = 245;
export const LOW = 200;
export const HIGH = 300;
const PULSE = 290;
/** How many pulses free a check valve that is stuck. */
const PULSES = 3;
/** Under this a pipe is drawn with nothing in it. */
const THIN = 150;
/** What a display that flies in real time uses up, beside these moments that go eleven times as fast. */
const REAL = 1 / 11;
/** How much of a whole burn one thruster is that fires for a moment. */
const PUFF = 0.3;
/** How long a valve is on its way. */
const TAKES = 1.2;

const outlets = Object.keys(SIDES).flatMap((side) => TANKS.map((i) => `${side}-${i}-out`));
const every = (names, is) => Object.fromEntries(names.map((name) => [name, is]));

/** The valves as the photograph has them: whatever is behind the tanks is closed, and everything before them is open. */
const REST = Object.fromEntries(
  Object.keys(SIDES).flatMap((side) => [
    ...['escape', 'supply', ...TANKS.map((i) => `${i}-in`), ...PURGES.map((i) => `purge-${i}-in`)].map((part) => [`${side}-${part}`, 'open']),
    ...[...TANKS, ...PURGES.map((i) => `purge-${i}`)].map((part) => [`${side}-${part}-out`, 'closed']),
  ]),
);

const half = (helium, warm) => ({ helium, warm, behind: HELD, feed: HELD, flow: 0, stuck: 0, leaking: 0, pulse: 0, fed: false, lines: HELD, purges: Object.fromEntries(PURGES.map((i) => [i, { held: HELD, passing: false }])), tanks: Object.fromEntries(TANKS.map((i) => [i, { level: 94, pressure: HELD, out: 0, filling: false }])) });

/**
 * The moments the screen can go to. Each is a list of what happens after how many seconds: the words for the state of the craft, the
 * valves that are asked for, and anything else that begins or ends.
 */
const MOMENTS = {
  start: { then: [[0, 'Free Flight Coast']], next: ['burn', 5] },
  burn: { then: [[0, 'Burn Preparation', every(outlets, 'open')], [2.5, 'Phasing Burn', {}, { burning: 1 }], [15, 'Phasing Burn', {}, { burning: 0 }], [16, 'Free Flight Coast', every(outlets, 'closed')]] },
  // CRS-2, 1 March 2013. Pulses of pressure from before the check valves got them unstuck.
  stuck: { since: 11 * 60 + 40, stuck: 'ox', then: [[0, 'Priming Propulsion'], [7, 'Priming Propulsion', {}, { pulse: 'ox' }], [10, 'Priming Propulsion', {}, { pulse: 'ox' }], [13, 'Priming Propulsion', {}, { pulse: 'ox' }], [19, 'Free Flight Coast']] },
  leak: { leaking: 'ox', then: [[0, 'Free Flight Coast'], [9, 'Free Flight Coast', { 'ox-2-in': 'closed', 'ox-2-out': 'closed' }]] },
  escape: { since: 84, then: [[0, 'Stage 1B'], [1.5, 'Launch Escape', {}, { escaping: true }], [9.5, 'Escape Coast', {}, { escaping: false }]] },
};

export const plumbing = () => {
  let name;
  /** Seconds into the moment, and since the page began. */
  let t;
  let passed = 0;
  let done;
  let asked;
  /** What a person has moved. The moment leaves it alone from then on. */
  let theirs;
  const now = {};

  const ask = (valves) => {
    for (const [valve, to] of Object.entries(valves)) if ((now.going[valve]?.to ?? now.is[valve]) !== to) now.going[valve] = { to, at: passed + TAKES };
  };
  const pulse = (side) => (now[side].pulse ||= passed + 1.1);

  const go = (moment = 'start') => {
    name = MOMENTS[moment] ? moment : 'start';
    [t, done, asked, theirs] = [0, 0, false, new Set()];
    const { stuck, leaking, since } = MOMENTS[name];
    Object.assign(now, { ox: half(3480, 66.4), fuel: half(3476, 67.1), is: { ...REST }, going: {}, burning: 0, escaping: false, quick: 1, doing: MOMENTS[name].then[0][1], since });
    if (stuck) {
      now[stuck].stuck = PULSES;
      now[stuck].feed = 118;
      for (const i of TANKS) now[stuck].tanks[i].pressure = 118;
      for (const i of PURGES) now[stuck].purges[i].held = 118;
    }
    if (leaking) now[leaking].leaking = 2;
  };

  const flows = (side, dt) => {
    const one = now[side];
    const open = (part) => now.is[`${side}-${part}`] === 'open';
    const toward = (from, to, speed) => from + (to - from) * Math.min(1, speed * dt);
    // A pulse is let go as fast as it was built up, and each one moves what is stuck a little.
    if (one.pulse && passed >= one.pulse) {
      one.pulse = 0;
      one.stuck = Math.max(0, one.stuck - 1);
    }
    one.fed = open('supply') && !one.stuck && one.helium > HELD;
    let need = 0;
    for (const i of TANKS) {
      const tank = one.tanks[i];
      const lost = one.leaking === i && tank.pressure > 1 ? 1 : 0;
      tank.out = tank.level > 0 && tank.pressure > 20 ? (now.escaping ? 9 : open(`${i}-out`) ? now.burning : 0) : 0;
      tank.level = Math.max(0, tank.level - (tank.out * 0.55 + lost * 1.2) * now.quick * dt);
      const joined = open(`${i}-in`);
      tank.pressure = joined ? toward(tank.pressure, Math.max(0, one.feed - lost * 60), 2.5) : Math.max(0, tank.pressure - (tank.out * 6 + lost * 20) * dt);
      tank.filling = joined && one.fed && (tank.out > 0 || lost > 0 || one.feed - tank.pressure > 3);
      if (joined) need += tank.out + lost * 8;
    }
    // The lines to the thrusters keep the pressure they were shut off with, until a thruster takes it.
    const taps = TANKS.filter((i) => open(`${i}-out`)).map((i) => one.tanks[i].pressure - one.tanks[i].out * 4);
    one.lines = taps.length ? toward(one.lines, Math.max(...taps), 4) : Math.max(0, one.lines - now.burning * 45 * dt);
    for (const i of PURGES) {
      const purge = one.purges[i];
      const [first, last] = ['in', 'out'].map((end) => open(`purge-${i}-${end}`));
      purge.passing = first && last && one.feed > 20 && (now.burning || one.feed - one.lines > 3);
      if (first) purge.held = one.feed;
      else if (last) purge.held = Math.min(purge.held, one.lines);
      if (!purge.passing) continue;
      need += 3;
      one.lines = toward(one.lines, one.feed, 2);
    }
    one.behind = toward(one.behind, one.pulse ? PULSE : HELD - Math.min(3, need * 0.3), 5);
    one.feed = one.fed ? toward(one.feed, one.behind - need * 1.4, 1.1) : Math.max(0, one.feed - need * 3 * dt);
    one.flow = one.fed && (need > 0 || one.behind - one.feed > 3) ? need + (one.behind - one.feed) / 20 : 0;
    one.helium = Math.max(0, one.helium - (one.flow * 4 + (now.escaping ? 160 : 0)) * now.quick * dt);
  };

  /** `led` is what another display says the craft is doing, and whether a thruster fires. */
  const step = (dt, led) => {
    t += dt;
    passed += dt;
    if (led) {
      if (!asked) Object.assign(now.is, every(outlets, 'open'));
      asked = true;
      now.escaping = led.doing === 'Launch Escape';
      now.burning = led.firing ? PUFF : 0;
      now.quick = REAL;
      now.doing = led.doing;
    } else {
      const { then, next } = MOMENTS[name];
      while (then[done] && t >= then[done][0]) {
        const [, doing, valves = {}, { pulse: side, ...rest } = {}] = then[done++];
        now.doing = doing;
        ask(Object.fromEntries(Object.entries(valves).filter(([valve]) => !theirs.has(valve))));
        // Somebody who sends the pulses is left to it.
        if (side && !theirs.has(`${side}-regulator`)) pulse(side);
        Object.assign(now, rest);
      }
      if (next && t >= next[1]) [name, t, done] = [next[0], 0, 0];
    }
    for (const [valve, { to, at }] of Object.entries(now.going)) {
      if (passed < at) continue;
      now.is[valve] = to;
      delete now.going[valve];
    }
    for (const side of Object.keys(SIDES)) flows(side, dt);
  };

  /** What a person sends to a part: a valve goes to its other side, and a regulator lets a pulse through. */
  const send = (part) => {
    theirs.add(part);
    const side = part.split('-')[0];
    if (part === `${side}-regulator`) pulse(side);
    else if (part in now.is && !now.going[part]) ask({ [part]: now.is[part] === 'open' ? 'closed' : 'open' });
  };

  go();
  return { now, step, go, send, at: () => passed, valve: (part) => (now.going[part] ? 'moving' : now.is[part]), going: (part) => now.going[part]?.to, seconds: () => t };
};

/** The pipes of one half: which of their runs something moves through, and which have nothing in them. The numbers are the ones in `examples/propulsion.html`. */
export const pipes = (now, side) => {
  const { flow, feed, lines, tanks, purges, stuck, fed } = now[side];
  const [first, second] = [purges[1].passing, purges[2].passing];
  const rows = [tanks[1].filling, tanks[2].filling, first, second, tanks[3].filling];
  const outs = [tanks[1].out && !now.escaping, tanks[2].out && !now.escaping, first, second, tanks[3].out && !now.escaping];
  const list = (all) => all.flatMap((on, i) => (on ? [i + 1] : [])).join(' ');
  const thin = feed < THIN;
  return {
    helium: { flow: list([now.escaping, flow > 0]) },
    regulated: { flow: list([now.escaping, flow > 0]) },
    checked: { flow: list([now.escaping, flow > 0]), empty: stuck ? '2' : '' },
    feed: { flow: list([flow > 0]), empty: thin && !flow ? '1 2' : thin ? '2' : '' },
    inlets: { flow: list(rows.map((on) => on && fed)), empty: thin && !flow ? 'all' : '' },
    purge: { flow: list([first, second, first, second]), empty: thin && !flow ? '1 2' : '' },
    outlets: { flow: list(outs), empty: lines < THIN && !outs.some(Boolean) ? 'all' : '' },
  };
};
