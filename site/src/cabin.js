// The cockpit on the home page: three displays that can each show any screen, over their keys. The camera is the cockpit's own.
import { agree, fly, follow, jump, land, leave, pointFar } from './flight.js';

/** What stands on the three displays, from left to right. */
const PHASES = { launch: ['ascent', 'audio', 'procedure'], coast: ['forward-view', 'audio', 'orbit'], docking: ['mechanisms', 'docking', 'vehicle'] };
/** The view out of the front in each of them. */
const AHEAD = { launch: 'ascent', coast: 'forward-view', docking: 'docking' };
/** A launch begins ten seconds before it. */
const START = -10;
const TABS = { orbit: 'orbit', vehicle: 'vehicle', procedures: 'procedure', settings: 'audio' };
/** The places in the tray over the bar, by what the tray is called. */
const DOCKS = { Settings: { audio: 'audio', cabin: 'cabin' }, Systems: { overview: 'vehicle', mech: 'mechanisms' } };
const WHERE = ['left', 'center', 'right'];

export const cabin = (root) => {
  const glass = root.querySelector('.window');
  glass.append(root.querySelector('template[data-screen="cockpit"]').content.cloneNode(true));
  const cockpit = glass.querySelector('spx-cockpit');
  const buttons = [...root.querySelectorAll('[data-phase]')];
  const handle = cockpit.querySelector('spx-handle');
  const displays = () => WHERE.map((slot) => cockpit.querySelector(`:scope > spx-display[slot=${slot}]`));
  let phase = 'coast';
  /** The display that flies the craft. Nobody has to look at it: it goes on out of sight, and comes back where it has got to. */
  let craft;

  /** The smallest thing on a display is 24 px high once the display is 1056 px wide, and a key once the picture is 720. Under that they are
   *  something to look at, and the camera still goes there. */
  const small = () => {
    const { clientWidth, clientHeight } = glass;
    const seen = Math.min(clientWidth * 0.89, clientHeight * 0.97 * (16 / 9));
    for (const part of cockpit.querySelectorAll(':scope > [slot]')) part.inert = part.slot === 'keys' ? clientWidth < 720 : seen < 1056;
  };

  const lead = () => {
    craft = displays().find((one) => one.querySelector('spx-forward-view')) ?? craft;
    follow(craft, displays());
  };
  /** Puts another screen in the same place. The new one starts from its template. */
  const change = (display, name, on = false) => {
    const back = !on && name === AHEAD[phase] && !craft.isConnected;
    const next = back ? craft : root.querySelector(`template[data-screen="${name}"]`)?.content.firstElementChild.cloneNode(true);
    if (!next) return;
    next.slot = display.slot;
    // It is the same craft, so the new screen goes on at the time and in the state of the one before it.
    if (!on && !back) agree(next, display);
    land(display);
    const held = display.matches(':focus-within');
    display.replaceWith(next);
    fly(next, on);
    if (!back && next.querySelector('spx-engines')) launch(next, on);
    lead();
    small();
    // The bar is the same thing on every screen, so focus stays on the tab that was pressed.
    if (held) next.querySelector(`spx-bar spx-tab[value="${next.querySelector('spx-bar').getAttribute('value')}"]`)?.focus?.();
  };
  /** The handle belongs to the rocket on the screen, so with a new one it is back in its place. */
  const launch = (display, again) => {
    if (handle) handle.released = false;
    if (again) jump(display, START);
  };
  const set = (next) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.phase === next));
    if (next === phase) {
      // Pressed once more, the launch starts from the top.
      if (craft.querySelector('spx-engines')) launch(craft, true);
      return;
    }
    const was = PHASES[phase];
    phase = next;
    displays().forEach((display, i) => PHASES[phase][i] !== was[i] && change(display, PHASES[phase][i], true));
  };
  for (const button of buttons) button.addEventListener('click', () => set(button.dataset.phase));

  cockpit.addEventListener('update', (event) => {
    const { target, detail } = event;
    if (target === cockpit) {
      glass.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    const tab = detail.value === 'attitude' ? AHEAD[phase] : TABS[detail.value];
    const name = target.localName === 'spx-bar' ? tab : target.localName === 'spx-dock' ? DOCKS[target.label]?.[detail.value] : undefined;
    if (name) {
      event.preventDefault();
      change(target.closest('spx-display'), name);
    }
    if (target.localName === 'spx-options' && target.label === 'Disable displays') {
      event.preventDefault();
      const other = displays()[Number(detail.value) - 1];
      if (other) other.asleep = true;
    }
  });

  // An armed command waits for a key on the ledge. The camera goes to the nearest pair of them, and back once the command is answered.
  let from;
  document.addEventListener('spx-armed', ({ detail }) => {
    if (detail.armed && WHERE.includes(cockpit.look) && [...cockpit.querySelectorAll('spx-button')].some((button) => button.armed)) {
      from = cockpit.look;
      cockpit.look = from === 'right' ? 'keys-right' : 'keys-left';
    } else if (!detail.armed && from) {
      const back = from;
      from = undefined;
      setTimeout(() => cockpit.look.startsWith('keys') && (cockpit.look = back), 500);
    }
  });

  cockpit.addEventListener('press', ({ target }) => {
    const screen = target.label?.match(/^Display (\d)$/)?.[1];
    if (screen) displays()[screen - 1].asleep = !displays()[screen - 1].asleep;
    if (target.label === 'Far field pointing') pointFar();
  });
  cockpit.addEventListener('release', () => new Set([...displays(), craft]).forEach(leave));
  const lamps = new MutationObserver(() => {
    for (const key of cockpit.querySelectorAll('spx-key[label^="Display "]')) key.lamp = displays()[Number(key.label.slice(-1)) - 1]?.asleep ? 'off' : 'blue';
  });
  lamps.observe(cockpit, { attributes: true, attributeFilter: ['asleep'], subtree: true });

  displays().forEach((display) => fly(display));
  lead();
  new ResizeObserver(small).observe(glass);
  set(root.dataset.phase ?? 'coast');
  root.toggleAttribute('data-ready', true);
};
