// From the pad to orbit in nine minutes, the way Crew-2 flew on 23 April 2021. The moments are the published timeline's. What happens
// between them is worked out from the published thrust of a Falcon 9, and fitted so that 2:14 after liftoff the screen says what the
// photograph of it says. Kilometers, seconds, tonnes and degrees.
import { FIRING } from './docking.js';

const EARTH = 6371;
const PULL = 398600.4;
const G = 9.80665;
/** How fast the ground goes along with the rocket, in kilometers a second. A speed on the screen is measured from the ground. */
const SPIN = 0.29;
const RAD = Math.PI / 180;

/** 09:49:02 UTC, as seconds of the day. */
const LIFTOFF = 9 * 3600 + 49 * 60 + 2;
const IGNITION = -3;
/** The first engines stop, the first stage lets go, the second one starts and stops, and Dragon leaves it. */
const [CUT, APART, SECOND, ORBIT, ALONE] = [156, 159, 167, 527, 718];
/** What the craft would do if it had to leave, which is the state the bar shows. 1a, 1b and 2a are in the timeline of Crew-2, the others in
 *  what was written about Demo-2. The first and the last two names are ours. */
const STATES = [[-Infinity, 'Countdown'], [0, 'Stage 1A'], [74, 'Stage 1B'], [155, 'Stage 2A'], [485, 'Stage 2B'], [508, 'Stage 2C'], [518, 'Stage 2D'], [524, 'Stage 2E'], [ORBIT, 'Orbit Insertion'], [ALONE, 'Dragon Separation']];
/** The throttle goes down before the air presses hardest, and up again after it. */
const THROTTLE = { from: 41, low: 53, until: 72, full: 82, least: 0.76869 };
/** The most each stage lets the crew feel, in g. The first is where the mark on the photograph stands, the second is ours. */
const MOST = { first: 3.35, second: 4.2 };

const between = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
const soft = (t, from, to) => between(t, from, to) ** 2 * (3 - 2 * between(t, from, to));
const towards = (value, aim, most) => value + Math.max(-most, Math.min(most, aim - value));

const air = (height) => 1.225 * Math.exp(-height / 7.6) * (height > 25 ? Math.exp((25 - height) / 60) : 1);
/** How hard the air pushes back, in kilonewtons. A blunt nose is worst near the speed of sound. */
const drag = (height, speed, area) => {
  const mach = (speed * 1000) / (height < 11 ? Math.sqrt(401.8 * (288.15 - 6.5 * height)) : 295);
  const shape = mach < 0.8 ? 0.3 : mach < 1.2 ? 0.3 + 0.875 * (mach - 0.8) : Math.max(0.25, 0.65 - 0.12 * (mach - 1.2));
  return (0.5 * air(height) * (speed * 1000) ** 2 * shape * area) / 1000;
};
const speedOf = ({ along, up }) => Math.hypot(along - SPIN, up);
const slope = (body) => (speedOf(body) > 0.005 ? Math.atan2(body.up, body.along - SPIN) / RAD : 90);
/** Moves a body on by `dt`: pushed along its nose and held back along its way, both in kilometers a second, each second. */
const move = (body, push, held, dt) => {
  const [nose, way, far] = [body.pitch * RAD, slope(body) * RAD, EARTH + body.height];
  const along = push * Math.cos(nose) - held * Math.cos(way) - (body.along * body.up) / far;
  const up = push * Math.sin(nose) - held * Math.sin(way) - PULL / far ** 2 + body.along ** 2 / far;
  body.along += along * dt;
  // The pad holds it until the engines push harder than its weight.
  body.up += (body.height > 0 || up > 0 ? up : 0) * dt;
  body.height += body.up * dt;
};

const DT = 0.05;
/** The engines of the first stage, against what they are said to push. It comes out of the fit. */
const POWER = 0.9322011;
/** The whole way up, worked out once: one entry for each twentieth of a second. */
const path = () => {
  const body = { along: SPIN, up: 0, height: 0, pitch: 90 };
  const all = [];
  let mass = 559.9945;
  for (let i = 0; i <= ORBIT / DT; i++) {
    const t = i * DT;
    let [push, held, spent] = [0, 0, 0];
    if (t < CUT) {
      held = drag(body.height, speedOf(body), 12);
      const { from, low, until, full, least } = THROTTLE;
      // The engines push harder where there is less air in their way.
      const strength = POWER * (8227 - 620 * Math.exp(-body.height / 7.2));
      const throttle = Math.min(1 - (1 - least) * (between(t, from, low) - between(t, until, full)), (MOST.first * G * mass + held) / strength);
      push = strength * throttle;
      spent = (8227 * POWER * throttle) / (311 * G);
      // It tips over a little, then falls into its curve by itself, and near the end it turns to a slope and stays there.
      if (t > 102.5) body.pitch = Math.max(41.9, body.pitch - 0.75 * DT);
      else if (t >= 10) body.pitch = Math.min(90, speedOf(body) < 0.12 || t < 16 ? 90 - 0.9248762 * between(t, 10, 15) : slope(body));
    } else {
      // What is left is the second stage, its fuel and Dragon.
      mass = Math.min(mass, 121.7789);
      if (t >= SECOND) {
        push = Math.min(981, MOST.second * G * mass);
        spent = push / (348 * G);
        body.pitch = towards(body.pitch, Math.atan(0.3581087 - 0.0006964679 * (t - SECOND)) / RAD, 0.6 * DT);
      }
    }
    all.push({ speed: speedOf(body) * 1000, felt: (push - held) / mass / G, ...body });
    move(body, push / mass / 1000, held / mass / 1000, DT);
    mass -= spent * DT;
  }
  return all;
};
let way;
const at = (t) => {
  way ??= path();
  if (t < 0) return { ...way[0], felt: 1 };
  if (t >= ORBIT) return { ...way.at(-1), felt: 0 };
  const from = way[Math.floor(t / DT)];
  const to = way[Math.min(way.length - 1, Math.floor(t / DT) + 1)];
  const part = (t / DT) % 1;
  return Object.fromEntries(Object.keys(from).map((name) => [name, from[name] + (to[name] - from[name]) * part]));
};

/** A rocket never points exactly where it wants to. Each axis swings slowly, more where the air is thickest, and shakes when a stage goes. The
 *  swing is set so that the photograph's own errors and rates are on the screen at its moment. */
const SWING = { pitch: [0.2028, 0.35, 1.4056, 1.6], yaw: [0.1067, 0.27, -1.2162, 0.9], roll: [0.5003, 0.19, 1.5358, -1.2] };
const SHOT = 134;
const swing = (axis, t) => {
  const [size, pace, phase, shake] = SWING[axis];
  const rough = soft(t, 1, 12) * (1 + 1.2 * Math.exp(-(((t - 62) / 20) ** 2))) * (1 - 0.7 * soft(t, ORBIT, ORBIT + 20));
  const kick = [CUT, SECOND, ORBIT, ALONE].reduce((sum, when) => sum + (t > when ? shake * Math.exp((when - t) / 3.5) * Math.sin(1.3 * (t - when)) : 0), 0);
  return size * rough * Math.sin(pace * (t - SHOT) + phase) + kick;
};
/** Where the craft wants to point. The rocket rolls onto its course after the pad, and flies with the crew's heads down. */
const AIM = {
  pitch: (t) => at(t).pitch,
  yaw: (t) => -11.4 * (soft(t, 12, 60) - soft(t, 200, 480)),
  roll: (t) => -130.3 - 46 * soft(t, 8, 24),
};
const AXES = ['pitch', 'yaw', 'roll'];

/** The escape: eight engines on the craft itself, for eight seconds. The peak is the one of the test in January 2020. Then it falls, and the
 *  parachutes come out at the heights NASA gives: 18,000 and 6,000 feet.
 *  https://www.nasa.gov/humans-in-space/top-10-things-to-know-for-nasas-spacex-demo-2-return/ */
const ESCAPE = { felt: 3.3, seconds: 8, drogues: 5.5, mains: 1.83 };
/** How fast it still falls under each, in kilometers a second near the sea. The first is NASA's 119 miles an hour, the second is ours. */
const FALLS = { drogues: 0.053, mains: 0.0072 };

/** One launch, for one screen. It starts at the time the screen's own clock says. */
export const ascent = (display) => {
  const find = (selector) => display.querySelector(selector);
  const parts = Object.fromEntries(Object.entries({ view: 'spx-forward-view', velocity: 'spx-tape[label=Velocity]', altitude: 'spx-tape[label=Altitude]', felt: 'spx-gauge[label=Acceleration]', thrusters: 'spx-thrusters', ball: 'spx-attitude-ball', engines: 'spx-engines', state: '[slot=state]', alert: 'spx-alert' }).map(([name, selector]) => [name, find(selector)]));
  const [, h = 9, m = 51, s = 16] = find('[slot=clock]')?.textContent.match(/(\d+):(\d+):(\d+)Z/) ?? [];
  let t = h * 3600 + m * 60 + Number(s) - LIFTOFF;
  /** Once it has left the rocket: when that was, and the craft on its own. */
  let escape;

  const alarm = (status, words) => words === '' ? Object.assign(parts.alert, { hidden: true }) : Object.assign(parts.alert, { status, time: clock(seconds()), acknowledged: false, hidden: false, textContent: words });
  const seconds = () => Math.floor(LIFTOFF + t + 1e-6);

  const fall = (dt) => {
    const { body, since } = escape;
    const age = t - since;
    const burning = age < ESCAPE.seconds;
    if (escape.doing === 'Splashdown') return;
    const speed = speedOf(body);
    const falling = body.up < 0 && !burning;
    // The small parachutes always go first, and pull it straight for a few seconds.
    const chute = !falling || body.height > ESCAPE.drogues ? undefined : escape.chute === 'mains' || (escape.chute && t - escape.opened > 6 && body.height < ESCAPE.mains) ? 'mains' : 'drogues';
    if (chute && chute !== escape.chute) Object.assign(escape, { chute, opened: t });
    // Under a parachute the air holds it back as much as it weighs at the speed it falls with. It opens over a few seconds, or it would tear.
    const open = chute ? soft(t, escape.opened - 1, escape.opened + (chute === 'mains' ? 9 : 5)) : 0;
    const bare = drag(body.height, speed, 26) / 12.5 / 1000;
    const held = Math.min(speed / dt / 2, bare + open * (G / 1000) * (speed / FALLS[chute || 'mains']) ** 2 * (air(body.height) / 1.225));
    const push = burning ? ((ESCAPE.felt * G) / 1000) * soft(age, -0.2, 0.4) + bare : 0;
    move(body, push, held, dt);
    escape.felt = ((burning ? push - bare : held) * 1000) / G;
    // Low down it leans out over the sea while it burns. Later the nose comes up, and the shield under it meets the air and the water.
    if (burning && body.height < 3) body.pitch = towards(body.pitch, 62, 5 * dt);
    const was = body.pitch;
    if (!burning) body.pitch = towards(body.pitch, 90, 3 * dt);
    escape.turning = burning ? 0 : (body.pitch - was) / dt;
    escape.doing = burning ? 'Launch Escape' : chute === 'mains' ? 'Main Parachutes' : chute === 'drogues' ? 'Drogue Parachutes' : 'Escape Coast';
    if (body.height <= 0 && falling) {
      Object.assign(body, { height: 0, up: 0, along: SPIN });
      Object.assign(escape, { felt: 1, doing: 'Splashdown' });
    }
  };

  const step = (dt) => {
    t += dt;
    if (escape) fall(dt);
  };
  const aims = (time) => Object.fromEntries(AXES.map((axis) => [axis, escape ? (axis === 'pitch' ? escape.body.pitch : escape.held[axis]) : AIM[axis](time)]));
  const errors = (time) => Object.fromEntries(AXES.map((axis) => [axis, swing(axis, time) * (escape ? (escape.doing === 'Splashdown' ? 0.4 : 6) : 1)]));
  const attitude = (time) => {
    const [aim, error] = [aims(time), errors(time)];
    return Object.fromEntries(AXES.map((axis) => [axis, aim[axis] - error[axis]]));
  };

  /** Writes it all into the screen. */
  const show = () => {
    const { view, velocity, altitude, felt, thrusters, ball, engines, state } = parts;
    const error = errors(t);
    const [before, now, after] = [t - 0.1, t, t + 0.1].map(attitude);
    // Degrees a minute, over a fifth of a second.
    const rate = Object.fromEntries(AXES.map((axis) => [axis, (after[axis] - before[axis]) * 300]));
    if (escape) rate.pitch += escape.turning * 60;
    const flown = escape ? { speed: speedOf(escape.body) * 1000, height: escape.body.height, felt: escape.felt } : at(t);
    const turned = { pitch: now.pitch, yaw: now.yaw, roll: now.roll, pitchError: error.pitch, yawError: error.yaw };
    Object.assign(view, { ...turned, rollError: error.roll, pitchRate: rate.pitch, yawRate: rate.yaw, rollRate: rate.roll, targetRight: -16.3 - now.yaw, targetUp: 53.7 - now.pitch, sunRight: 8.7 - now.yaw, sunUp: 70.7 - now.pitch });
    Object.assign(ball, turned);
    velocity.value = Math.round(flown.speed);
    altitude.value = Number(flown.height.toFixed(2));
    felt.value = Number(flown.felt.toFixed(2));
    const peak = escape || t >= ORBIT ? undefined : t < CUT ? 'first' : 'second';
    Object.assign(felt, { target: peak && MOST[peak], targetName: peak ? `Stage ${peak === 'first' ? 1 : 2} Peak` : '' });
    const first = t < APART;
    Object.assign(engines, { stage: first ? 'falcon-9' : 'falcon-9-upper', firing: !escape && (first ? t >= IGNITION && t < CUT : t >= SECOND && t < ORBIT) ? 'all' : '' });
    // The small thrusters are for flying alone.
    const alone = escape ? !['Launch Escape', 'Splashdown'].includes(escape.doing) : t >= ALONE;
    Object.assign(thrusters, {
      off: alone ? '' : 'all',
      escape: escape ? (escape.doing === 'Launch Escape' ? 'firing' : undefined) : t < ORBIT ? 'ready' : undefined,
      firing: escape?.turning && !escape.chute ? FIRING.pitch[Math.sign(escape.turning)] : !escape && t >= ALONE && t < ALONE + 6 ? FIRING.forward[1] : '',
    });
    state.value = escape?.doing ?? STATES.findLast(([from]) => t >= from)[1];
  };

  return {
    step,
    show,
    seconds,
    /** Leaves the rocket. In orbit there is nothing to leave it for. */
    escape: () => {
      if (escape || t >= ORBIT) return;
      const { along, up, height, pitch } = at(t);
      escape = { since: t, held: { yaw: AIM.yaw(t), roll: AIM.roll(t) }, body: { along, up, height, pitch }, felt: 0, turning: 0, doing: 'Launch Escape' };
      alarm('warning', 'Launch escape');
    },
    /** Goes to a moment, in seconds after liftoff. */
    go: (moment) => {
      t = Number(moment);
      escape = undefined;
      alarm('rate', '');
    },
  };
};
const two = (n) => String(n).padStart(2, '0');
const clock = (seconds) => [seconds / 3600, (seconds / 60) % 60, seconds % 60].map((n) => two(Math.floor(n))).join(':');
