// The last twenty meters to the station. The craft flies itself in until someone takes a hand control, and the same thrusters, the same
// clock and the same limits hold for both. Meters, seconds and degrees, except that a craft turns so slowly that it is told in degrees a minute.
import { fixed } from '../../dist/flight/index.js';

/** Which thrusters fire for a push along or round each axis. Those in front are off this close to a station. The pairs are ours. */
export const FIRING = {
  right: { 1: 'a2 b2', '-1': 'c2 d2' },
  up: { 1: 'b2 c2', '-1': 'a2 d2' },
  forward: { 1: 'a2 b2 c2 d2', '-1': 'b2 d2' },
  pitch: { 1: 'a3 d3', '-1': 'b3 c3' },
  yaw: { 1: 'a1 b1', '-1': 'c1 d1' },
  roll: { 1: 'a3 b1 c3 d1', '-1': 'a1 b3 c1 d3' },
};
const WAYS = Object.keys(FIRING);
const MOVES = ['right', 'up', 'forward'];
const TURNS = ['pitch', 'yaw', 'roll'];

/** What a contact has to be inside, from the International Docking System Standard, IDD revision F, table 3.3.1.1-2. */
const LIMITS = { slowest: 0.05, closing: 0.1, drift: 0.04, offset: 0.1, angle: 4, turning: 12 };
/** How many digits each of them is written with. */
const DIGITS = { closing: 2, drift: 2, offset: 2, angle: 1, turning: 1 };
/** What one press of a hand control adds: meters a second, or degrees a minute. */
const PULSE = { small: { move: 0.02, turn: 6 }, large: { move: 0.1, turn: 30 } };
/** What the thrusters do in a second when the craft flies itself. */
const PUSH = { move: 0.05, turn: 45 };
/** A thruster is on or off, so it waits until the craft is this far from the speed it wants, and then fires until it is close. */
const SLACK = { move: [0.012, 0.002], turn: [1.8, 0.3] };

const START = 19.82;
/** After a contact that was refused it waits here. */
const BACK = 5;
const HOOKS = 12;
const RAD = Math.PI / 180;
const clip = (value, most) => Math.max(-most, Math.min(most, value));

/** One approach, for one screen. */
export const approach = (display) => {
  const find = (selector) => display.querySelector(selector);
  const craft = {
    // Where the craft's ring is from the station's: to the right, above, and in front of it. Forward makes the last one smaller.
    right: 0.21, up: -0.14, range: START,
    pitch: -0.6, yaw: 0.5, roll: 0.7,
    speed: { right: 0, up: 0, forward: 0, pitch: 0.4, yaw: -1.2, roll: -1.6 },
  };
  /** `approach`, `hold`, `retreat`, `hand`, `contact`, `docked` or `release`. */
  let doing = 'approach';
  let at = 0;
  let since = 0;
  let away = START;
  let hooks = 0;
  /** What the last contact was like. It stays on the screen while the craft is docked. */
  let touched;
  /** Which way each axis is being pushed, and until when for a press by hand. */
  const push = Object.fromEntries(WAYS.map((way) => [way, 0]));
  const until = {};

  const go = (next) => {
    doing = next;
    since = at;
  };
  const alarm = (status, words) => {
    const alert = find('spx-alert');
    if (!alert) return;
    const [, time = ''] = find('[slot=clock]')?.textContent.match(/\/(.+)Z/) ?? [];
    Object.assign(alert, { status, time, acknowledged: false, hidden: !words });
    if (words) alert.textContent = words;
  };

  /** Turns a push the craft feels into the station's directions, since a craft that leans moves the way it leans. */
  const outward = ([x, y, z]) => {
    const [sr, cr] = [Math.sin(craft.roll * RAD), Math.cos(craft.roll * RAD)];
    const [sp, cp] = [Math.sin(craft.pitch * RAD), Math.cos(craft.pitch * RAD)];
    const [sy, cy] = [Math.sin(craft.yaw * RAD), Math.cos(craft.yaw * RAD)];
    const [x1, y1] = [x * cr + y * sr, y * cr - x * sr];
    const [y2, z2] = [y1 * cp + z * sp, z * cp - y1 * sp];
    return [x1 * cy + z2 * sy, y2, z2 * cy - x1 * sy];
  };
  const offset = () => Math.hypot(craft.right, craft.up);
  const now = () => {
    const reads = {
      closing: craft.speed.forward,
      drift: Math.hypot(craft.speed.right, craft.speed.up),
      offset: offset(),
      angle: Math.max(Math.hypot(craft.pitch, craft.yaw), Math.abs(craft.roll)),
      turning: Math.max(...TURNS.map((axis) => Math.abs(craft.speed[axis]))),
    };
    return Object.fromEntries(Object.entries(reads).map(([name, value]) => [name, Number(value.toFixed(DIGITS[name]))]));
  };
  /** Judged by the numbers as they are written, so a screen that says 0.10 never fails a limit of 0.10. */
  const inside = (reads) => ({
    closing: reads.closing >= LIMITS.slowest && reads.closing <= LIMITS.closing,
    ...Object.fromEntries(['drift', 'offset', 'angle', 'turning'].map((name) => [name, reads[name] <= LIMITS[name]])),
  });

  /** The speed the craft wants when it flies itself. */
  const wanted = () => {
    const wants = Object.fromEntries(TURNS.map((axis) => [axis, clip(-craft[axis] * 7, 24)]));
    const home = doing === 'hold' ? 0 : 0.12;
    Object.assign(wants, { right: clip(-craft.right * home, 0.09), up: clip(-craft.up * home, 0.09), forward: 0 });
    // It doesn't come closer until it is on the way in, and slows down all the way to the ring.
    if (doing === 'approach' && offset() < 0.12 + 0.06 * craft.range) wants.forward = 0.07 + 0.02 * craft.range;
    if (doing === 'retreat') wants.forward = -Math.min(0.4, 0.06 + 0.12 * Math.max(0, away - craft.range));
    return wants;
  };
  const steer = (dt) => {
    const wants = wanted();
    for (const way of WAYS) {
      const kind = MOVES.includes(way) ? 'move' : 'turn';
      const error = wants[way] - craft.speed[way];
      const [starts, stops] = SLACK[kind];
      if (Math.abs(error) > starts) push[way] = Math.sign(error);
      else if (Math.abs(error) < stops || Math.sign(error) !== push[way]) push[way] = 0;
      if (push[way]) craft.speed[way] += push[way] * Math.min(Math.abs(error), PUSH[kind] * dt);
    }
  };

  const touch = () => {
    const reads = now();
    const fits = inside(reads);
    craft.range = 0;
    if (Object.values(fits).every(Boolean)) {
      go('contact');
      touched = reads;
      for (const way of WAYS) craft.speed[way] = 0;
      return;
    }
    const why = !fits.offset ? `${fixed(reads.offset, 2)} m off to the side` : !fits.angle ? `${fixed(reads.angle, 1)}° off` : !fits.drift ? `moving sideways at ${fixed(reads.drift, 2)} m/s` : !fits.turning ? `turning at ${fixed(reads.turning, 0)}°/m` : reads.closing > LIMITS.closing ? `too fast, at ${fixed(reads.closing, 2)} m/s` : `too slow, at ${fixed(reads.closing, 2)} m/s`;
    alarm('warning', `No capture: ${why}`);
    away = BACK;
    craft.speed.forward = -Math.max(0.06, reads.closing * 0.4);
    go('retreat');
  };

  /** Outside of this nobody can be brought back by looking at the port, so the craft stops itself. */
  const strayed = () => {
    const { speed } = craft;
    if (offset() > 1 + 0.3 * craft.range && craft.right * speed.right + craft.up * speed.up > 0) return 'Left the corridor';
    if (craft.range > 40 && speed.forward < 0) return 'Too far out';
    if (TURNS.some((axis) => Math.abs(craft[axis]) > 20 && craft[axis] * speed[axis] > 0)) return 'Turned too far';
  };

  const step = (dt) => {
    at += dt;
    for (const way of WAYS) if (until[way] <= at) push[way] = until[way] = 0;
    if (doing === 'docked') return;
    if (doing === 'contact') {
      // The petals pull it straight, then the hooks close one after another.
      for (const name of ['right', 'up', 'pitch', 'yaw', 'roll']) craft[name] *= Math.exp(-dt * 1.4);
      hooks = clip(Math.floor((at - since - 2) * 2), HOOKS);
      if (hooks === HOOKS) go('docked');
      return;
    }
    if (doing === 'release') {
      hooks = Math.max(0, HOOKS - Math.floor((at - since) * 4));
      if (hooks === 0) {
        away = START;
        go('retreat');
      }
      return;
    }
    if (doing === 'hand') {
      const why = strayed();
      if (why) {
        alarm('caution', why);
        go('hold');
      }
    } else steer(dt);
    // Air that leaks, sunlight and the thin air up there: a craft is never quite still.
    TURNS.forEach((axis, i) => (craft.speed[axis] += Math.sin(at * 0.31 + i * 2.1) * 0.5 * dt));
    MOVES.forEach((axis, i) => (craft.speed[axis] += Math.sin(at * 0.17 + i * 1.7) * 0.0016 * dt));
    for (const axis of TURNS) craft[axis] += (craft.speed[axis] / 60) * dt;
    craft.right += craft.speed.right * dt;
    craft.up += craft.speed.up * dt;
    craft.range -= craft.speed.forward * dt;
    if (craft.range <= 0) touch();
    if (doing === 'retreat' && craft.range >= away - 0.05) go('hold');
  };

  display.addEventListener('pulse', ({ detail: { axis, way, size } }) => {
    if (['contact', 'docked', 'release'].includes(doing)) return;
    if (doing !== 'hand') {
      for (const name of WAYS) push[name] = 0;
      go('hand');
    }
    const turns = TURNS.includes(axis);
    if (turns) craft.speed[axis] += way * PULSE[size].turn;
    else {
      const adds = outward(MOVES.map((name) => (name === axis ? way * PULSE[size].move : 0)));
      MOVES.forEach((name, i) => (craft.speed[name] += adds[i]));
    }
    push[axis] = way;
    until[axis] = at + (size === 'large' ? 0.5 : 0.22);
  });
  display.addEventListener('execute', ({ target }) => {
    const { command } = target.dataset;
    if (command === 'retreat') {
      away = START;
      go('retreat');
    }
    if (command === 'hold') go(doing === 'docked' ? 'release' : doing === 'hold' ? 'approach' : 'hold');
    if (command) alarm('rate', '');
  });

  /** The blue ring is the way the craft moves, so it is on the port when the craft will get there. Backing off, it is the way the craft came from. */
  const heading = () => {
    const { right, up, forward } = craft.speed;
    if (Math.hypot(right, up, forward) < 0.004) return { targetRight: undefined, targetUp: undefined };
    const way = forward < 0 ? -1 : 1;
    return { targetRight: Math.atan2(way * right, Math.abs(forward)) / RAD - craft.yaw, targetUp: Math.atan2(way * up, Math.abs(forward)) / RAD - craft.pitch };
  };
  const NAMES = { approach: 'Final Approach', hold: 'Hold', retreat: 'Retreat', hand: 'Final Approach', contact: 'Contact', docked: 'Docked', release: 'Undocking' };
  /** Writes it all into the screen. */
  const show = () => {
    const { right, up, range, pitch, yaw, roll, speed } = craft;
    const joined = ['contact', 'docked', 'release'].includes(doing);
    const reads = joined ? touched : now();
    const fits = inside(reads);
    const errors = { pitchError: -pitch, yawError: -yaw, rollError: -roll };
    const view = find('spx-forward-view');
    Object.assign(view, {
      pitch, yaw, roll, ...errors, pitchRate: speed.pitch, yawRate: speed.yaw, rollRate: speed.roll,
      range, secondRange: range * 1.0025 + 0.02, rangeRate: -speed.forward, secondRangeRate: joined ? 0 : 0.01 - speed.forward,
      ...heading(),
      sunRight: 3.2 - yaw, sunUp: 5 - pitch,
    });
    Object.assign(find('spx-docking-camera'), { right, up, range, pitch, yaw, roll, marks: fits.drift && fits.offset && fits.angle && fits.turning ? 'guides' : 'target' });
    Object.assign(find('spx-attitude-ball'), { pitch, yaw, roll, pitchError: -pitch, yawError: -yaw });
    find('spx-thrusters').firing = joined ? '' : [...new Set(WAYS.flatMap((way) => FIRING[way][push[way]]?.split(' ') ?? []))].join(' ');
    Object.assign(find('spx-docking-ring'), { state: doing === 'docked' ? 'latched' : joined ? 'contact' : 'open', hooks });
    for (const check of display.querySelectorAll('[data-limit]')) {
      const { limit } = check.dataset;
      check.value = fixed(reads[limit], DIGITS[limit]);
      check.met = fits[limit];
    }
    const [hold, retreat] = ['hold', 'retreat'].map((name) => find(`[data-command=${name}]`));
    const words = doing === 'docked' || doing === 'release' ? 'Undock' : doing === 'hold' && !stopping() ? 'Resume' : 'Hold';
    if (hold.textContent !== words) {
      // An armed command must never turn into another one under the finger.
      hold.armed = false;
      hold.textContent = words;
    }
    hold.running = (doing === 'hold' && stopping()) || doing === 'release';
    hold.disabled = doing === 'contact';
    retreat.running = doing === 'retreat';
    // Out where a retreat ends there is nothing to back off to.
    retreat.disabled = joined || (doing !== 'retreat' && craft.range >= START - 0.05);
    if (retreat.disabled) retreat.armed = false;
    for (const pad of display.querySelectorAll('spx-hand-control')) pad.disabled = joined;
    find('[slot=state]').value = NAMES[doing];
    find('spx-readout[slot=mode]').value = doing === 'hand' ? 'By hand' : 'Automatic';
  };
  /** Holding, but not yet still. */
  const stopping = () => at - since < 1.2 || Math.hypot(...MOVES.map((axis) => craft.speed[axis])) > 0.02;

  return { step, show };
};
