// The console on the home page: three displays that can each show any screen, and a camera that moves between them.
import { fly, land, pointFar } from './flight.js';

const TABS = { orbit: 'orbit', attitude: 'forward-view', vehicle: 'vehicle', procedures: 'procedure', settings: 'audio' };
const DOCK = { audio: 'audio', cabin: 'cabin' };
const WHERE = ['left', 'center', 'right'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export const cabin = (root) => {
  const glass = root.querySelector('.window');
  glass.append(root.querySelector('template[data-screen="console"]').content.cloneNode(true));
  const dash = root.querySelector('.dash');
  const buttons = [...root.querySelectorAll('[data-look]')];
  const displays = () => [...dash.querySelectorAll('.screens > spx-display')];
  let look = 'console';
  let from;
  /** Too narrow to hit one key of it. There it is a picture, and the buttons above it still move the camera. */
  const small = () => root.clientWidth < 1240;

  /** Puts another screen in the same place. The new one starts from its template. */
  const change = (display, name) => {
    const next = root.querySelector(`template[data-screen="${name}"]`)?.content.firstElementChild.cloneNode(true);
    if (!next) return;
    land(display);
    display.replaceWith(next);
    fly(next, false);
    // The bar is the same thing on every screen, so focus stays on the tab that was pressed.
    next.querySelector(`spx-bar spx-tab[value="${next.querySelector('spx-bar').getAttribute('value')}"]`)?.focus?.();
  };

  let shot = { scale: 1, x: 0, y: 0 };

  /** Where the camera has to stand for `look`, measured with the console at its own size. */
  const frame = () => {
    const box = { width: glass.clientWidth, height: glass.clientHeight };
    const display = displays()[WHERE.indexOf(look)];
    const place = display ? { x: display.offsetLeft, y: display.offsetTop, width: display.offsetWidth, height: display.offsetHeight } : { x: 0, y: 0, width: dash.offsetWidth, height: dash.offsetHeight };
    const scale = display ? Math.min((box.width - 24) / place.width, (box.height - 24) / place.height) : 1;
    return { scale, x: box.width / 2 - (place.x + place.width / 2) * scale, y: box.height / 2 - (place.y + place.height / 2) * scale };
  };
  /** While the camera moves, the console is a scaled picture. At rest it is laid out again at that size, so hairlines stay hairlines. */
  const picture = ({ scale, x, y }) => {
    dash.style.removeProperty('width');
    dash.style.removeProperty('--spx-u');
    dash.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  const rest = ({ scale, x, y }) => {
    dash.style.transition = 'none';
    dash.style.width = `${glass.clientWidth * scale}px`;
    dash.style.setProperty('--spx-u', `${(glass.clientWidth * scale) / 6320}px`);
    dash.style.transform = `translate(${x}px, ${y}px)`;
  };
  let move;
  const aim = (animate = true) => {
    clearTimeout(move);
    dash.style.transition = 'none';
    picture(shot);
    shot = frame();
    if (animate && !calm.matches) {
      dash.getBoundingClientRect();
      dash.style.transition = '';
      picture(shot);
      move = setTimeout(() => rest(shot), 720);
    } else rest(shot);
    root.dataset.look = look;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.look === look));
    // Only the display the camera stands at can be pressed. From the whole console its tabs are 14 px high, so there the keys are live and the
    // glass is something to look at, except the display with a command that waits for its key.
    const index = WHERE.indexOf(look);
    displays().forEach((item, i) => (item.inert = i !== index && WHERE[i] !== from));
    dash.querySelector('.ledge').inert = index >= 0;
    dash.inert = small();
    glass.role = small() ? 'img' : null;
    glass.ariaLabel = small() ? 'Three flight displays side by side over a panel of keys' : null;
  };
  const go = (where) => {
    look = where;
    aim();
    root.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      from = undefined;
      go(button.dataset.look);
    });
  }
  // A press on a display brings the camera to it. The buttons do the same for a keyboard.
  glass.addEventListener('click', ({ clientX, clientY }) => {
    if (look !== 'console' || from) return;
    const at = displays().findIndex((item) => {
      const { left, right, top, bottom } = item.getBoundingClientRect();
      return clientX > left && clientX < right && clientY > top && clientY < bottom;
    });
    if (at >= 0) go(WHERE[at]);
  });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && look !== 'console' && !event.defaultPrevented) {
      go('console');
      buttons[0].focus();
    }
  });

  dash.addEventListener('update', (event) => {
    const { target, detail } = event;
    const display = target.closest('spx-display');
    const name = target.localName === 'spx-bar' ? TABS[detail.value] : target.localName === 'spx-dock' && target.label === 'Settings' ? DOCK[detail.value] : undefined;
    if (name) {
      event.preventDefault();
      change(display, name);
      aim(false);
    }
    if (target.localName === 'spx-options' && target.label === 'Disable displays') {
      event.preventDefault();
      const other = displays()[Number(detail.value) - 1];
      if (other) other.asleep = true;
    }
  });

  // An armed command waits for a key on the ledge. The camera goes to the keys, and back once the command is answered.
  document.addEventListener('spx-armed', ({ detail }) => {
    if (detail.armed && WHERE.includes(look) && [...dash.querySelectorAll('spx-button')].some((button) => button.armed)) {
      from = look;
      go('console');
    } else if (!detail.armed && from) {
      const back = from;
      from = undefined;
      setTimeout(() => look === 'console' && go(back), 500);
    }
  });

  dash.addEventListener('press', ({ target }) => {
    const screen = target.label?.match(/^Display (\d)$/)?.[1];
    if (screen) displays()[screen - 1].asleep = !displays()[screen - 1].asleep;
    if (target.label === 'Far field pointing') pointFar();
  });
  const lamps = new MutationObserver(() => {
    for (const key of dash.querySelectorAll('spx-key[label^="Display "]')) key.lamp = displays()[Number(key.label.slice(-1)) - 1]?.asleep ? 'off' : 'blue';
  });
  lamps.observe(dash.querySelector('.screens'), { attributes: true, attributeFilter: ['asleep'], subtree: true, childList: true });

  displays().forEach((display) => fly(display));
  new ResizeObserver(() => aim(false)).observe(glass);
  // It opens where somebody already asked for. Otherwise a phone starts close to one display, because three side by side are a stripe there.
  look = root.dataset.look ?? (root.clientWidth < 720 ? 'left' : 'console');
  aim(false);
  root.toggleAttribute('data-ready', true);
};
