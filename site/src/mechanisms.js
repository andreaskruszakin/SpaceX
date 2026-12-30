// What holds the craft together and lets it go: the nosecone, the capture ring, the hooks, the parachutes and the pumps. A mechanism is
// asked for something, moves for a while, and then its switches say so. Seconds here where the craft takes minutes.
import { fixed } from '../../dist/flight/index.js';

/** Six hooks at a time. The first set is the one that is closed in the photograph, where it keeps the nosecone shut. */
const SETS = [['h2', 'h3', 'h6', 'h7', 'h10', 'h11'], ['h1', 'h4', 'h5', 'h8', 'h9', 'h12']];
const HOOKS = SETS.flat();
const LATCHES = ['l1', 'l2', 'l3'];
const PLUGS = ['u1', 'u2'];
/** The tiles beside them, by the `data-part` they have on the screen. */
const TILES = ['shut', 'held', 'open', 'ready', 'retracted', 'latched', 'aligned', 'trunk', 'drogues', 'mains', 'cut', 'ballast', 'bilge'];
const PARTS = [...TILES, ...HOOKS, ...LATCHES, ...PLUGS];
/** How long each is on its way. What a charge cuts or fires is there at once. */
const TAKES = { shut: 3, held: 3, open: 6, retracted: 4, latched: 1, aligned: 2.5, ballast: 1.5, bilge: 1.5, h: 3.5, l: 1, u: 2.5 };
const takes = (part) => TAKES[part] ?? (/^[hlu]\d/.test(part) ? TAKES[part[0]] : 0);
/** What a full turn of a seat counts to. The outer two go further. */
const SEATS = [79805, 75970, 75970, 79805];

const every = (names, is) => Object.fromEntries(names.map((name) => [name, is]));
/** The nosecone shut, and held by one set of hooks. */
const SHUT = { ...every(PARTS, 'no'), ...every([...SETS[0], ...LATCHES, 'shut', 'held', 'ready', 'retracted', 'latched', 'aligned'], 'yes') };
/** The nosecone open and nothing in the ring. */
const OPEN = { ...every(PARTS, 'no'), ...every([...LATCHES, 'open', 'retracted', 'latched', 'aligned'], 'yes') };
const CAUGHT = { ...OPEN, ready: 'yes' };

/**
 * The moments a screen can go to. Each has the time since liftoff, how it stands at first, what is asked of it and when, and the moment
 * it goes on to by itself. Docking and hard capture are 11 minutes apart, as they were on Demo-2.
 */
const MOMENTS = {
  start: { from: { ...SHUT, ...every(PLUGS, 'yes'), open: 'wrong' }, then: [[0, 'Free Flight Coast']], next: ['nosecone', 4] },
  seats: { since: -2 * 3600, from: SHUT, turning: 12, then: [[0, 'Seats to Launch Position'], [12, 'Countdown']] },
  nosecone: { from: { ...SHUT, ...every(PLUGS, 'yes'), open: 'wrong' }, then: [[0, 'Nosecone Opening', { ...every([...SETS[0], ...PLUGS, 'shut', 'held', 'ready'], 'no') }], [2.5, 'Nosecone Opening', { open: 'yes' }], [9, 'Free Flight Coast']], next: ['soft', 12] },
  soft: { since: 18 * 3600 + 53 * 60 + 15, from: OPEN, then: [[0.5, 'Final Approach', { retracted: 'no' }], [6, 'Soft Capture', { latched: 'again', l1: 'again', l2: 'again', l3: 'again', aligned: 'again' }], [9.5, 'Ring Retracting', { retracted: 'yes' }], [13.5, 'Ready to Hook', { ready: 'yes' }]], next: ['hard', 15.5] },
  hard: { since: 19 * 3600 + 4 * 60 + 15, from: CAUGHT, then: [[0.5, 'Hard Capture', every(SETS[0], 'yes')], [4.5, 'Hard Capture', every(SETS[1], 'yes')], [8.5, 'Umbilicals Mating', every(PLUGS, 'yes')], [11, 'Docked']] },
  switch: { since: 19 * 3600 + 4 * 60 + 15, from: { ...CAUGHT, ...every(SETS[0], 'yes') }, then: [[0.5, 'Hard Capture', every(SETS[1], 'yes')], [4, 'Hook 5 Holding', { h5: 'wrong' }], [15, 'Hook 5 Checked', { h5: 'yes' }], [16.5, 'Umbilicals Mating', every(PLUGS, 'yes')], [19, 'Docked']] },
  splashdown: { since: 70 * 3600 + 59 * 60, from: { ...SHUT, trunk: 'yes' }, then: [[1.5, 'Drogue Parachutes', { drogues: 'yes' }], [6, 'Main Parachutes', { mains: 'yes' }], [12, 'Splashdown', { cut: 'yes' }], [14, 'Turning Upright', { ballast: 'yes' }], [19, 'Upright', { ballast: 'no', bilge: 'yes' }]] },
};

/** What the state of a flight on another display asks of the mechanisms. `hooks` is how many of the twelve that one counts. */
const asked = (doing, hooks) => {
  if (['Drogue Parachutes', 'Main Parachutes', 'Splashdown'].includes(doing)) return { ...SHUT, trunk: 'yes', drogues: 'yes', mains: doing === 'Drogue Parachutes' ? 'no' : 'yes', ...(doing === 'Splashdown' ? { cut: 'yes', ballast: 'yes' } : {}) };
  if (doing === 'Escape Coast') return { ...SHUT, trunk: 'yes' };
  if (/^(Countdown|Stage|Orbit Insertion|Launch Escape)/.test(doing)) return SHUT;
  if (['Final Approach', 'Hold', 'Retreat'].includes(doing)) return { ...OPEN, retracted: 'no' };
  if (['Contact', 'Docked', 'Undocking'].includes(doing)) {
    const sets = SETS.map((set, i) => every(set, hooks >= 6 * (i + 1) ? 'yes' : hooks > 6 * i ? 'moving' : 'no'));
    return { ...CAUGHT, ...sets[0], ...sets[1], ...every(PLUGS, doing === 'Docked' ? 'yes' : 'no'), ...(doing === 'Undocking' ? every([...LATCHES, 'latched'], 'no') : {}), ready: hooks ? 'yes' : 'no', retracted: hooks ? 'yes' : 'moving' };
  }
  return OPEN;
};

const two = (n) => String(n).padStart(2, '0');
const span = (seconds) => `T${seconds < 0 ? '−' : '+'}${[Math.abs(seconds) / 3600, (Math.abs(seconds) / 60) % 60, Math.abs(seconds) % 60].map((n) => two(Math.floor(n))).join(':')}`;
const parse = (text = '') => {
  const [, sign, h, m, s] = text.match(/([+−-]?)(\d+):(\d+):(\d+)/) ?? [];
  return h === undefined ? 0 : (sign === '−' || sign === '-' ? -1 : 1) * (Number(h) * 3600 + Number(m) * 60 + Number(s));
};

/** The mechanisms of one screen. `lead` hands back the display that flies the craft, for a screen that stands beside one. */
export const mechanisms = (display, lead) => {
  const find = (selector) => display.querySelector(selector);
  const [clock, since] = display.querySelectorAll('[slot=clock]');
  /** The second of the day it lifted off in, and how long ago that is on the photograph. */
  const begun = parse(since?.textContent);
  const liftoff = parse(clock?.textContent) - begun;
  const tiles = Object.fromEntries(TILES.map((part) => [part, find(`[data-part=${part}]`)]));
  const seats = [...display.querySelectorAll('.seats > div')];
  const list = find('.look');
  const row = list.firstElementChild.cloneNode(true);

  let name = 'start';
  let t = 0;
  let from = begun;
  let doing = 'Free Flight Coast';
  /** How each part stands, and what those on their way will be, and when. */
  let is = { ...MOMENTS.start.from };
  let going = {};
  let done = 0;

  const ask = (parts) => {
    for (const [part, to] of Object.entries(parts)) {
      // Another display says how it moves.
      if (to === 'moving') {
        is[part] = 'moving';
        delete going[part];
        continue;
      }
      if (to === (going[part]?.to ?? is[part])) continue;
      const long = to === 'wrong' ? 0 : takes(part);
      // Caught by the petals, a latch gives way and is back where it was.
      going[part] = { to: to === 'again' ? 'yes' : to, at: is[part] === 'moving' && !going[part] ? t : t + long };
    }
  };
  const settle = () => {
    for (const [part, { to, at }] of Object.entries(going)) {
      if (t < at) continue;
      is[part] = to;
      delete going[part];
    }
  };
  const go = (moment) => {
    name = MOMENTS[moment] ? moment : 'start';
    [t, done, going] = [0, 0, {}];
    from = MOMENTS[name].since ?? begun;
    is = { ...MOMENTS[name].from };
  };
  const step = (dt) => {
    t += dt;
    const other = lead?.();
    if (other) {
      doing = other.querySelector('[slot=state]')?.value ?? doing;
      ask(asked(doing, other.querySelector('spx-docking-ring')?.hooks ?? 0));
      settle();
      return;
    }
    const { then, next } = MOMENTS[name];
    while (then[done] && t >= then[done][0]) {
      doing = then[done][1];
      ask(then[done][2] ?? {});
      done++;
    }
    settle();
    if (next && t >= next[1]) go(next[0]);
  };

  const says = (part) => (going[part] ? 'moving' : is[part]);
  const named = (state) => [...HOOKS, ...LATCHES, ...PLUGS].filter((part) => says(part) === state).join(' ');
  /** How far the seats have turned, from 0 to 1. */
  const turned = () => (lead?.() || !MOMENTS[name].turning ? 1 : Math.min(1, t / MOMENTS[name].turning));

  /** Every part this screen is about, how it is, and whether someone should look. */
  const parts = () => {
    const closed = HOOKS.filter((part) => says(part) === 'yes').length;
    const wrong = HOOKS.find((part) => says(part) === 'wrong');
    const cone = nosecone();
    return [
      ['Nosecone open switch', ...(is.open === 'wrong' && !going.open ? ['Fault', true] : ['Working'])],
      ['Docking seal heater', ...(says('shut') === 'yes' && MOMENTS[name].from.open === 'wrong' && !lead?.() ? ['Off', true] : ['On'])],
      ['Nosecone', cone],
      ['Capture ring', { yes: 'Retracted', no: 'Out', moving: 'Moving' }[says('retracted')]],
      wrong ? [`Hook ${wrong.slice(1)} switch`, 'Fault', true] : ['Hooks', `${closed} of 12 closed`],
      ['Umbilicals', { yes: 'Connected', no: 'Apart', moving: 'Moving' }[says('u1')]],
      ['Seats', turned() < 1 ? 'Turning' : 'At rest'],
      ['Parachutes', is.cut === 'yes' ? 'Released' : is.mains === 'yes' ? 'Mains out' : is.drogues === 'yes' ? 'Drogues out' : 'Packed'],
    ];
  };
  const nosecone = () => (says('open') === 'moving' && going.open?.to === 'yes' ? 'Opening' : says('shut') === 'moving' ? (going.shut?.to === 'yes' ? 'Closing' : 'Unlatching') : is.open === 'yes' ? 'Held open' : 'Held closed');

  let written = '';
  /** Writes the list again only when it says something else, so a screen reader isn't sent back to its start. */
  const write = () => {
    const all = find('.view')?.value === 'all';
    const rows = parts().filter(([, , caution]) => all || caution);
    const text = JSON.stringify(rows);
    if (text === written) return;
    written = text;
    list.replaceChildren(...rows.map(([part, words, caution]) => {
      const item = row.cloneNode(true);
      const icon = item.querySelector('spx-icon');
      icon.status = caution ? 'caution' : 'neutral';
      icon.label = caution ? 'caution' : 'fine';
      icon.nextSibling.data = part;
      item.querySelector('small').textContent = words;
      return item;
    }));
    if (!rows.length) list.append(Object.assign(document.createElement('li'), { textContent: 'No cautions' }));
  };
  display.addEventListener('update', ({ target }) => target.matches('.view') && queueMicrotask(write));

  const show = () => {
    for (const part of TILES) if (tiles[part]) tiles[part].state = says(part);
    Object.assign(find('spx-docking-hooks'), { engaged: named('yes'), moving: named('moving'), wrong: named('wrong') });
    find('.nosecone spx-readout').value = nosecone();
    seats.forEach((seat, i) => {
      const part = turned();
      // The motor starts slowly and stops slowly.
      seat.querySelector('spx-readout').value = fixed(SEATS[i] * part * part * (3 - 2 * part), 2);
      Object.assign(seat.querySelector('spx-icon'), part < 1 ? { name: 'down', label: 'turning' } : { name: 'rest', label: 'at rest' });
    });
    const mech = find('spx-dock-item[value=mech]');
    if (mech) mech.status = Object.keys(is).some((part) => says(part) === 'wrong') ? 'degraded' : 'neutral';
    if (!lead?.()) {
      find('[slot=state]').value = doing;
      if (since) since.textContent = span(from + Math.floor(t));
    }
    write();
  };

  return { step, show, go, seconds: () => (lead?.() ? undefined : liftoff + from + Math.floor(t)) };
};
