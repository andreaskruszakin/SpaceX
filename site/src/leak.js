// The air leak on the home page. The words stand on the page and scroll. Beside them stays a window onto one screen and the keys under
// it. The camera over them, the air in the cabin and the side the craft shows all follow the scroll, so going back up the page puts the air back.
import { drawn } from './dom.js';

/** Where the pressure is while the page is between two parts of the story, in psia. */
const AIR = [[0.3, 14.7], [1, 14.02], [1.5, 13.5], [3.3, 13.3], [3.85, 14.7]];
const LIMITS = { caution: 14.1, warning: 13.55 };
/**
 * What the camera shows, as `[from, to, x, y, width, height]`: the part of the story it holds still for, and the box that has to be in
 * view, in display px. The keys lie under the screen, from 1112 down. A narrow window goes closer, so its words stay large enough to read.
 */
const shots = (width, height) => {
  if (width >= 620) return [[0, 0.3, 470, 80, 970, 780], [0.7, 1.3, 838, 60, 480, 330], [1.7, 2.3, 470, 60, 900, 1010], [2.7, 3.35, 20, 1120, 700, 620], [3.75, 4, 0, 0, 1920, 1530]];
  const [alarm, last] = height > 1.4 * width ? [[440, 60, 760, 1010], [430, 0, 1060, 1530]] : [[436, 760, 520, 330], [0, 0, 1920, 1530]];
  return [[0, 0.3, 850, 60, 590, 480], [0.7, 1.5, 950, 70, 256, 230], [1.85, 2.3, ...alarm], [2.75, 3.35, 40, 1130, 610, 560], [3.75, 4, ...last]];
};
const between = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));
const soft = (at) => at * at * (3 - 2 * at);
const mix = (from, to, at) => from + (to - from) * at;

const pressure = (at) => {
  const next = AIR.findIndex(([when]) => at <= when);
  if (next < 0) return AIR.at(-1)[1];
  if (!next) return AIR[0][1];
  const [[from, high], [to, low]] = [AIR[next - 1], AIR[next]];
  return mix(high, low, between(at, from, to));
};

/** The vehicle screen on a calm day, and the two sets of keys from the panel under it. */
const build = ({ vehicle, cockpit }) => {
  const screen = drawn(vehicle);
  screen.inert = true;
  const keep = (selector, attributes) => Object.entries(attributes).forEach(([name, value]) => screen.querySelector(selector).setAttribute(name, value));
  keep('[label="PPO2"]', { value: '3.1' });
  keep('[label="Cabin temp"]', { value: '22' });
  for (const icon of screen.querySelectorAll('.systems [status]')) {
    icon.removeAttribute('status');
    icon.label = 'fine';
    icon.closest('li').querySelector('small').textContent = 'On';
  }
  screen.querySelector('.mics').remove();
  screen.querySelector('.alerts').replaceChildren(drawn('<spx-alert hidden></spx-alert>'));
  const keys = [...drawn(cockpit).querySelectorAll('.ledge spx-keys')].slice(0, 2);
  for (const key of keys[0].querySelectorAll('[action]')) key.removeAttribute('action');
  const ledge = Object.assign(document.createElement('div'), { className: 'keys' });
  ledge.append(...keys);
  return { screen, ledge };
};

export const leak = (root, screens) => {
  const stage = root.querySelector('.scene');
  const parts = [...root.querySelectorAll(':scope > ol > li')];
  const { screen, ledge } = build(screens);
  const world = Object.assign(document.createElement('div'), { className: 'world' });
  world.append(screen, ledge);
  stage.append(world);

  const gauge = screen.querySelector('[label="Cabin pressure"]');
  const marks = ['overview', 'air'].map((name) => screen.querySelector(`spx-dock-item[value="${name}"]`));
  const alert = screen.querySelector('spx-alert');
  const craft = screen.querySelector('spx-model');
  const guard = ledge.querySelector('spx-guard');
  const key = ledge.querySelector('[label="Depress response"]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let [width, height] = [0, 0];
  let level;
  let open;

  const look = (at) => {
    const all = shots(width, height);
    const next = all.findIndex(([, to]) => at <= to);
    const [from, to] = [all[at < all[next][0] ? next - 1 : next], all[next]];
    const way = from === to ? 0 : between(at, from[1], to[0]);
    // Somebody who asked for less motion gets the next picture without the way to it.
    const gone = calm.matches ? Math.round(way) : soft(way);
    const scale = ([, , , , wide, high]) => Math.log(Math.min(width / wide, height / high));
    const s = Math.exp(mix(scale(from), scale(to), gone));
    const [x, middle] = [2, 3].map((side) => mix(from[side] + from[side + 2] / 2, to[side] + to[side + 2] / 2, gone));
    // Over the screen there is nothing to see, so a high window gets its room at the bottom.
    const y = Math.max(middle, height / 2 / s - 24);
    world.style.transform = `translate(${(width / 2 - x * s).toFixed(2)}px, ${(height / 2 - y * s).toFixed(2)}px) scale(${s.toFixed(4)})`;
  };
  const tell = (at) => {
    const value = Number(pressure(at).toFixed(2));
    gauge.value = value;
    const now = value < LIMITS.warning ? 'warning' : value < LIMITS.caution ? 'caution' : '';
    if (now !== level) {
      level = now;
      for (const mark of marks) mark.status = level || 'neutral';
      alert.hidden = !level;
      if (level) Object.assign(alert, { status: level, textContent: level === 'warning' ? 'Cabin pressure too low' : 'Cabin pressure low' });
    }
    // The cover and the key follow the page only where the page passes them. In between they are the visitor's.
    const lifted = at > 2.9 && at < 3.7;
    if (lifted !== open) guard.open = open = lifted;
    ledge.inert = !lifted;
    key.lamp = at > 3.25 && at < 3.7 ? 'on' : 'off';
  };

  /** Which part of the story is at the middle of the stage: 1.5 is halfway from the second to the third. */
  const where = () => {
    const { top } = stage.getBoundingClientRect();
    // Where the stage is as wide as the window the words run under it, and their middle is that of what is left of the window.
    const middle = width >= root.clientWidth ? (top + height + innerHeight) / 2 : top + height / 2;
    const middles = parts.map((part) => {
      const box = part.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    const next = middles.findIndex((y) => y > middle);
    if (!next) return 0;
    if (next < 0) return parts.length - 1;
    return next - 1 + between(middle, middles[next - 1], middles[next]);
  };
  let waiting = false;
  /** Pictures in a row that took far too long. A machine without a graphics card needs half a second for one of the craft, and there it stands still. */
  let slow = 0;
  const say = (now) => {
    waiting = false;
    const at = where();
    look(at);
    tell(at);
    // The craft goes round once while the story is told, and stands at the end as it did at the start.
    if (calm.matches || slow > 2 || !craft.hasAttribute('ready')) return;
    craft.yaw = (at / (parts.length - 1)) * 360;
    requestAnimationFrame((next) => (slow = slow > 2 || next - now > 70 ? slow + 1 : 0));
  };
  const soon = () => {
    if (!waiting) requestAnimationFrame(say);
    waiting = true;
  };
  new ResizeObserver(([{ contentRect }]) => {
    ({ width, height } = contentRect);
    say();
  }).observe(stage);
  // It listens while it is in the window and no longer.
  new IntersectionObserver(([{ isIntersecting }]) => {
    isIntersecting ? addEventListener('scroll', soon, { passive: true }) : removeEventListener('scroll', soon);
    soon();
  }).observe(root);

  // Somebody who presses the key themselves is taken to the end of the story.
  key.addEventListener('press', () => parts.at(-1).scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }));
};
