// The home page: the Earth that turns, the cockpit, the air leak, the drawing that becomes a screen, and the gauge to try.
import { craft, lineUp } from './craft.js';
import { drawn, el } from './dom.js';
import { draft } from './draft.js';
import { leak } from './leak.js';
import { fly } from './traffic.js';

/** The first sign of a person: a move, a touch, a key or a scroll. Until then a phone on a slow line pays for the first screen alone. */
const somebody = new Promise((come) => {
  for (const sign of ['pointermove', 'pointerdown', 'keydown', 'scroll']) addEventListener(sign, come, { once: true, passive: true, capture: true });
  if (scrollY) come();
});

/**
 * Loads what a part of the page needs, once that part is about as far away as the window is high, and hands it to `act`. When it doesn't
 * arrive, because the line dropped or a network's sign-in page answered, it asks again, and waits twice as long each time.
 */
const near = async (part, load, act, wait = 2000) => {
  await somebody;
  new IntersectionObserver(async ([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    const all = await load().catch(() => {});
    if (all) act(all);
    else setTimeout(() => near(part, load, act, wait * 2), wait);
  }, { rootMargin: '80%' }).observe(part);
};

// The Earth is on the first screen. Every other element is further down, so all of them come once somebody goes there, and the font on
// their keys is asked for in the same round. Somebody who leaves in the middle of it stops it, and that is no error.
const elements = () => (document.fonts.load('600 1em Barlow').catch(() => {}), import('../../dist/index.js'));
const [cockpit, story, sheet, foot] = ['cabin', 'leak', 'draft', 'below'].map((name) => document.querySelector(`[data-${name}]`));
// The screens are a file of their own, so the page is up before anybody has paid for a cockpit.
let asked;
const screens = () =>
  (asked ??= fetch(cockpit.dataset.cabin).then((answer) => answer.json()).catch((lost) => {
    asked = undefined;
    throw lost;
  }));
// The flight on its displays comes with the cockpit, so nobody waits for a launch and a docking who doesn't go there.
near(cockpit, () => Promise.all([screens(), import('./cabin.js'), elements(), craft()]), ([all, { cabin }]) => cabin(cockpit, all));
near(story, () => Promise.all([screens(), elements(), craft()]), ([all]) => leak(story, all));
near(sheet, () => Promise.all([screens(), elements()]), ([{ orbit }]) => draft(sheet, drawn(orbit)));
lineUp();
// The cards hold elements too, and somebody can jump past everything above them.
for (const cards of document.querySelectorAll('.tiles')) near(cards, elements, () => {});
// The Earth the page ends over.
near(foot, elements, async () => {
  const globe = el('spx-globe', { latitude: 8, longitude: 5, 'sun-latitude': 20, 'sun-longitude': -60, inclination: 51.64, node: -60, along: 75, near: 0 });
  foot.append(globe);
  await customElements.whenDefined('spx-globe');
  fly(globe);
});

// The gauge to try. It has its limits, so a new number is all it needs.
const trial = document.querySelector('[data-trial]');
trial.addEventListener('update', ({ detail }) => (trial.querySelector('spx-gauge').value = detail.value));

const earth = document.querySelector('[data-earth] spx-globe');
customElements.whenDefined('spx-globe').then(() => {
  document.documentElement.dataset.drawn = '';
  fly(earth);
});
