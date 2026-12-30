// A small flight for the screens on the site: a coast in orbit, a slew when someone sends one, and a suit leak check.
import { fixed } from '../../dist/flight/index.js';
import { ascent } from './ascent.js';
import { approach, FIRING } from './docking.js';
import { mechanisms } from './mechanisms.js';
import { propulsion } from './propulsion.js';
import { clock, parse, since } from './time.js';

const EARTH = 6371;
const GRAVITY = 398600.4;
const PERIGEE = EARTH + 379.4;
const APOGEE = EARTH + 416.2;
const HALF = (PERIGEE + APOGEE) / 2;
const ECCENTRICITY = (APOGEE - PERIGEE) / (APOGEE + PERIGEE);
const PER_SECOND = 360 / (2 * Math.PI * Math.sqrt(HALF ** 3 / GRAVITY));

/** A coast to start from, with the numbers of the photograph. */
const flight = {
  at: 0,
  attitude: { pitch: 5.9, yaw: -48, roll: 4.3 },
  aim: { pitch: 4.9, yaw: -40, roll: 3.7 },
  rate: { pitch: -7.6, yaw: 123.4, roll: -6.2 },
  push: { pitch: 0, yaw: 0, roll: 0 },
  target: { yaw: -35.8, pitch: 4.2 },
  mode: 'Align for Burn',
  state: 'Deorbit Burn Slew',
};
const AXES = ['pitch', 'yaw', 'roll'];
const FASTEST = { pitch: 150, yaw: 240, roll: 90 };
const turn = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;

/** Far field pointing turns towards the sun, and the next one turns back, so it can be sent again. */
const AIMS = [
  { pitch: -14, yaw: 12, roll: 0, state: 'Far Field Pointing', mode: 'Sun + GEO' },
  { pitch: 4.9, yaw: -40, roll: 3.7, state: 'Deorbit Burn Slew', mode: 'Align for Burn' },
];
let next = 0;
const point = () => {
  const { state, mode, ...aim } = AIMS[next];
  next = (next + 1) % AIMS.length;
  Object.assign(flight, { aim, state, mode });
};

const steer = (dt) => {
  for (const axis of AXES) {
    const error = turn(flight.attitude[axis], flight.aim[axis]);
    // Thrusters are on or off, so inside a tenth of a degree the craft drifts and nothing fires.
    const quiet = Math.abs(error) < 0.4 && Math.abs(flight.rate[axis]) < 5;
    const wanted = Math.max(-FASTEST[axis], Math.min(FASTEST[axis], error * 26));
    const change = quiet ? 0 : Math.max(-95 * dt, Math.min(95 * dt, wanted - flight.rate[axis]));
    flight.push[axis] = Math.abs(change) > 0.6 * dt ? Math.sign(change) : 0;
    flight.rate[axis] += change;
    if (quiet) flight.rate[axis] += (Math.sin(flight.at * 0.21 + AXES.indexOf(axis) * 2) * 2.2 + error * 3 - flight.rate[axis]) * Math.min(1, dt);
    flight.attitude[axis] += (flight.rate[axis] / 60) * dt;
  }
};

/** The screens that show a docking, a launch or the mechanisms, each with one of its own. */
const trips = new WeakMap();
/** In a cockpit all the displays belong to one craft, so they say the time and the state of the one that flies it. */
const leads = new WeakMap();
const lines = (display) => [...display.querySelectorAll('[slot=clock]')];
/** Gives one screen the time and the state of another. */
export const agree = (display, other) => {
  for (const selector of ['[slot=state]', 'spx-readout[slot=mode]']) {
    const [mine, theirs] = [display, other].map((one) => one.querySelector(selector));
    if (mine && theirs) mine.value = theirs.value;
  }
  // Only a craft whose liftoff is known has a second line, and then every screen of it does.
  const [mine, theirs] = [lines(display), lines(other)];
  if (!theirs.length) return;
  if (mine.length === 1 && theirs.length === 2) mine[0].after((mine[1] = mine[0].cloneNode()));
  if (theirs.length === 1) mine.splice(1).forEach((line) => line.remove());
  mine.forEach((line, i) => (line.textContent = theirs[i].textContent));
};

/** When each screen was last written. */
const shown = new WeakMap();
const started = new WeakMap();

/** Writes the state of the flight into one screen. */
const show = (display) => {
  const find = (selector) => display.querySelector(selector);
  if (!started.has(display)) {
    const [zulu, launched] = lines(display).map((line) => line.textContent);
    const day = zulu?.split('/')[0] ?? '79';
    const from = parse(zulu) ?? 14 * 3600;
    started.set(display, { day, clock: from, liftoff: launched && from - parse(launched), at: flight.at, phase: find('spx-status[slot=status]')?.seconds, splash: find('spx-strip spx-clock')?.seconds, along: find('spx-globe')?.along });
  }
  const begin = started.get(display);
  const passed = flight.at - begin.at;
  const trip = trips.get(display);
  const seconds = trip?.seconds?.() ?? Math.floor(begin.clock + passed);
  const [zulu, launched] = lines(display);
  // A flight goes on past midnight, and a countdown can start before it.
  const [day, second] = [Math.floor(seconds / 86400), ((seconds % 86400) + 86400) % 86400];
  if (zulu) zulu.textContent = `${String(Number(begin.day) + day).padStart(begin.day.length, '0')}/${clock(second)}Z`;
  if (launched && begin.liftoff !== undefined) launched.textContent = since(seconds - begin.liftoff);

  trip?.show();
  const view = !trip && find('spx-forward-view');
  if (view) {
    const { attitude, aim, rate, push, target } = flight;
    const error = Object.fromEntries(AXES.map((axis) => [axis, turn(attitude[axis], aim[axis])]));
    Object.assign(view, { ...attitude, pitchError: error.pitch, yawError: error.yaw, rollError: error.roll, pitchRate: rate.pitch, yawRate: rate.yaw, rollRate: rate.roll, targetRight: turn(attitude.yaw, target.yaw), targetUp: target.pitch - attitude.pitch });
    const ball = find('spx-attitude-ball');
    if (ball) Object.assign(ball, { ...attitude, pitchError: error.pitch, yawError: error.yaw });
    const thrusters = find('spx-thrusters');
    if (thrusters) thrusters.firing = AXES.flatMap((axis) => FIRING[axis][push[axis]] ?? []).join(' ');
    const state = find('[slot=state]');
    if (state) state.value = flight.state;
    const mode = find('spx-readout[slot=mode]');
    if (mode) mode.value = flight.mode;
  }

  const lead = leads.get(display);
  if (lead) agree(display, lead);

  const globe = find('spx-globe');
  if (globe) {
    globe.along = begin.along + passed * PER_SECOND;
    const anomaly = ((begin.along + 122 + passed * PER_SECOND) * Math.PI) / 180;
    const radius = (HALF * (1 - ECCENTRICITY ** 2)) / (1 + ECCENTRICITY * Math.cos(anomaly));
    const readouts = Object.fromEntries([...display.querySelectorAll('spx-strip spx-readout')].map((item) => [item.label, item]));
    if (readouts.Altitude) readouts.Altitude.value = fixed(radius - EARTH, 1);
    if (readouts['Inertial velocity']) readouts['Inertial velocity'].value = fixed(Math.sqrt(GRAVITY * (2 / radius - 1 / HALF)), 2);
  }
  const splash = find('spx-strip spx-clock');
  if (splash && begin.splash) splash.seconds = Math.round(begin.splash + passed);
  const status = find('spx-status[slot=status]');
  if (status && begin.phase) {
    const left = Math.max(0, Math.round(begin.phase - passed));
    status.seconds = left;
    const phase = find('spx-phase[state=running]');
    if (phase?.seconds !== undefined) phase.seconds = left;
  }
  for (const pass of display.querySelectorAll('spx-pass')) {
    if (!started.has(pass)) started.set(pass, { seconds: pass.seconds, whole: pass.seconds / (pass.left || 1), at: flight.at });
    const { seconds: full, whole, at } = started.get(pass);
    const left = full - (flight.at - at);
    pass.seconds = Math.max(0, Math.round(left > 0 ? left : (left % whole) + whole));
    pass.left = pass.seconds / whole;
  }
};

/** The leak check on the procedure screen. Four minutes in the craft, 24 seconds here. */
const LENGTH = 24;
const checks = new Map();
const leakCheck = (display, dt) => {
  const run = checks.get(display);
  if (!run) return;
  run.left = Math.max(0, run.left - dt);
  const items = [...display.querySelectorAll('spx-check')];
  items[0].value = String(Math.ceil((run.left / LENGTH) * 240));
  items[0].met = run.left === 0;
  items.filter((item) => item.unit === 'psid').forEach((item, i) => (item.value = fixed(Math.max(0, 0.02 + 0.06 * Math.sin(run.left * 0.9 + i * 1.7) * (run.left / LENGTH)), 2)));
  items.filter((item) => item.label.endsWith('suit status')).forEach((item, i) => {
    item.met = run.left < 9 - i * 2;
    item.value = item.met ? 'Nominal' : 'Checking';
  });
  if (run.left === 0) {
    checks.delete(display);
    const dialog = display.querySelector('spx-dialog');
    if (dialog) dialog.open = true;
  }
};

const live = new Set();
/** Screens nobody has seen yet. */
const off = new WeakSet();
const seen = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    isIntersecting ? live.add(target) : live.delete(target);
    if (isIntersecting && off.delete(target)) target.toggleAttribute('enter', true);
  }
  wake();
});

const known = new WeakSet();
/** Connects a screen to the flight. It stops when the screen leaves the window. One that comes `on` lets its instruments come up from empty. */
export const fly = (display, on = true) => {
  seen.observe(display);
  if (known.has(display)) return;
  known.add(display);
  if (on) off.add(display);
  if (display.querySelector('spx-docking-camera')) trips.set(display, approach(display));
  if (display.querySelector('spx-engines')) trips.set(display, ascent(display));
  if (display.querySelector('spx-schematic')) trips.set(display, propulsion(display, () => leads.get(display)));
  if (display.querySelector('spx-docking-hooks')) trips.set(display, mechanisms(display, () => leads.get(display)));
  display.addEventListener('execute', ({ target }) => {
    const words = target.textContent.trim().toLowerCase();
    if (words.startsWith('far field')) point();
    if (words.startsWith('initiate')) checks.set(display, { left: LENGTH });
    if (words.startsWith('halt')) checks.delete(display);
  });
  display.addEventListener('click', ({ target }) => {
    if (target.closest?.('[data-timeline]')) {
      const timeline = display.querySelector('spx-timeline');
      timeline.expanded = !timeline.expanded;
    }
    if (target.closest?.('spx-dialog [slot=actions]')) display.querySelector('spx-dialog').open = false;
    const timer = target.closest?.('.timer');
    if (timer && target.closest('spx-button')) stopwatch(timer, target.textContent.trim());
  });
  display.addEventListener('update', ({ target, detail }) => {
    if (target.localName === 'spx-seats') {
      const seat = target.querySelector(`[value="${detail.value}"]`);
      display.querySelector('spx-tray').heading = `${seat.label} audio`;
    }
    if (target.localName === 'spx-options' && target.label === 'Cabin') display.querySelector('.room')?.style.setProperty('opacity', { high: 1, medium: 0.7, low: 0.42, off: 0.14 }[detail.value]);
  });
};
export const land = (display) => {
  seen.unobserve(display);
  live.delete(display);
  checks.delete(display);
};
export const pointFar = point;
/** Makes displays follow the one that flies the craft. */
export const follow = (lead, displays) => {
  for (const display of displays) {
    if (display === lead) leads.delete(display);
    else {
      leads.set(display, lead);
      // At once, or a display that has just come on shows a time of its own until the next frame.
      agree(display, lead);
    }
  }
};
/** Sends a screen to a moment: a launch in seconds after liftoff, the mechanisms by a name. */
export const jump = (display, moment) => {
  trips.get(display)?.go?.(moment);
  show(display);
};
/** Takes the craft off its rocket, if it is on one. */
export const leave = (display) => trips.get(display)?.escape?.();

const watches = new Map();
const stopwatch = (timer, words) => {
  const watch = watches.get(timer) ?? { seconds: 0, on: false };
  if (words === 'Reset') watch.seconds = 0;
  else watch.on = !watch.on;
  watches.set(timer, watch);
  wake();
  timer.querySelector('spx-readout').value = String(Math.floor(watch.seconds));
  const button = timer.querySelectorAll('spx-button')[1];
  button.textContent = watch.on ? 'Stop' : 'Start';
};

const still = matchMedia('(prefers-reduced-motion: reduce)');
let last;
let pace = 1;
/** Makes the flight run faster than it would. The film does, because a craft takes a quarter of a minute to turn. */
export const hurry = (times) => (pace = times);
let running = false;
const busy = () => live.size > 0 || [...watches.values()].some(({ on }) => on);
/** Nothing runs while no screen is in the window. The flight goes on from where it was once one is. */
const wake = () => {
  if (running || !busy()) return;
  running = true;
  last = undefined;
  requestAnimationFrame(frame);
};
const frame = (real) => {
  const now = real * pace;
  const gap = last === undefined ? 0 : (now - last) / 1000;
  // Under reduced motion the numbers change once a second and nothing glides.
  if (last === undefined || gap >= (still.matches ? 1 : 1 / 32)) {
    last = now;
    let dt = Math.min(gap, 1.5);
    flight.at += dt;
    for (; dt > 0; dt -= 0.05) steer(Math.min(dt, 0.05));
    // The one that flies the craft goes on while the camera is on another, or while it sleeps, because the others read from it.
    const flying = new Set([...live].flatMap((display) => (leads.has(display) ? [leads.get(display), display] : [display])));
    const leading = new Set([...live].map((display) => leads.get(display)));
    for (const display of flying) {
      if (display.asleep && !leading.has(display)) continue;
      const trip = trips.get(display);
      for (let left = trip ? Math.min(gap, 1.5) : 0; left > 0; left -= 0.05) trip.step(Math.min(left, 0.05));
      // Only the view from the front moves fast enough to see. The rest is numbers and a slow orbit, four times a second.
      if (display.querySelector('spx-forward-view') || now - (shown.get(display) ?? -Infinity) > 250) {
        shown.set(display, now);
        show(display);
      }
      leakCheck(display, Math.min(gap, 1.5));
    }
    for (const [timer, watch] of watches) {
      if (!watch.on) continue;
      watch.seconds += Math.min(gap, 1.5);
      timer.querySelector('spx-readout').value = String(Math.floor(watch.seconds));
    }
  }
  running = busy();
  if (running) requestAnimationFrame(frame);
};
