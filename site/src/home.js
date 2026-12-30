// The home page: the Earth that turns, the numbers, the drawing that becomes a screen, the cockpit, and the two things to try.
import { craft, lineUp } from './craft.js';
import { drawn } from './dom.js';
import { count, draft } from './moves.js';

document.querySelectorAll('[data-count]').forEach(count);

/** Calls `act` once, when a part of the page is about as far away as the window is high. */
const near = (part, act) =>
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    act();
  }, { rootMargin: '80%' }).observe(part);

// The Earth is on the first screen. Every other element is further down, so all of them come once somebody goes there, and the font on
// their keys is asked for in the same round. Somebody who leaves in the middle of it stops it, and that is no error.
const elements = () => (document.fonts.load('600 1em Barlow').catch(() => {}), import('../../dist/index.js'));
// The screens are a file of their own, so the page is up before anybody has paid for a cockpit.
let asked;
const screens = () => (asked ??= fetch(document.querySelector('[data-cabin]').dataset.cabin).then((answer) => answer.json()));
near(document.querySelector('[data-draft]'), async () => {
  const [{ orbit }] = await Promise.all([screens(), elements()]);
  document.querySelectorAll('[data-draft]').forEach((root) => draft(root, drawn(orbit)));
  document.documentElement.dataset.drawn = '';
});
// The flight on its displays comes with it, so the first screen doesn't wait for a launch and a docking.
document.querySelectorAll('[data-cabin]').forEach((root) => near(root, () => Promise.all([import('./cabin.js'), screens(), elements(), craft()]).then(([{ cabin }, all]) => cabin(root, all))));
lineUp();

// The trial on the home page: a trim, the gauge that follows it, and the alert it raises.
const trial = document.querySelector('[data-trial]');
trial?.addEventListener('update', ({ target, detail }) => {
  if (target.localName !== 'spx-stepper') return;
  const gauge = trial.querySelector('spx-gauge');
  gauge.value = detail.value;
  const level = detail.value < 12 ? 'warning' : detail.value < 13.9 ? 'caution' : '';
  const place = trial.querySelector('.alerts');
  if (place.dataset.level === level) return;
  place.dataset.level = level;
  if (!level) return place.replaceChildren();
  const alert = document.createElement('spx-alert');
  alert.status = level;
  alert.textContent = level === 'warning' ? 'Cabin pressure too low' : 'Cabin pressure low';
  place.replaceChildren(alert);
});

// What the two presses did, in words, beside the pair on the home page.
const pair = document.querySelector('[data-pair]');
if (pair) {
  const say = (words) => (pair.querySelector('.log').textContent = words);
  pair.addEventListener('arm', () => say('Armed. Nothing has been sent.'));
  pair.addEventListener('execute', () => say('Sent.'));
  pair.addEventListener('disarm', () => say('Let go. Nothing was sent.'));
}

// The Earth on the home page turns to its place once, and then the craft goes round it at the speed the station does.
const earth = document.querySelector('[data-earth] spx-globe');
if (earth) {
  const DEGREES_A_SECOND = 360 / 5560;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const start = { longitude: earth.longitude, along: earth.along };
  if (!calm.matches) {
    const began = performance.now();
    const turn = (now) => {
      const left = (1 - Math.min(1, (now - began) / 1800)) ** 4;
      earth.longitude = start.longitude - 50 * left;
      earth.along = start.along - 70 * left;
      if (left && !earth.matches(':active')) requestAnimationFrame(turn);
    };
    requestAnimationFrame(turn);
    setInterval(() => !document.hidden && earth.getBoundingClientRect().bottom > 0 && (earth.along += DEGREES_A_SECOND), 1000);
  }
}
