import { cabin } from './cabin.js';
import { clock, count, draft } from './moves.js';
import { configurator } from './config.js';
import { el, keep, more } from './dom.js';
import { fly } from './flight.js';
import { frame } from './frame.js';
import { getLanguage, LANGUAGES, onLanguage, play, setLanguage } from './play.js';
import { readings } from './readings.js';
import { search } from './search.js';
import { select } from './select.js';

frame();
clock(document.querySelector('[data-clock]'));
search(document.querySelector('[data-search]'));

document.addEventListener('click', async ({ target }) => {
  const button = target.closest?.('[data-copy]');
  if (!button) return;
  const words = button.dataset.words ?? (button.dataset.words = button.textContent);
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Select it and copy';
  }
  clearTimeout(button.timer);
  button.timer = setTimeout(() => (button.textContent = words), 1400);
});

for (const square of document.querySelectorAll('.tokens.motion .draw')) square.addEventListener('click', () => square.toggleAttribute('data-moved'));

document.querySelectorAll('[data-play]').forEach(play);

// A row wider than its page starts with the current one in view, and says on which side there is more.
for (const row of document.querySelectorAll('.tabs, .readings .pick, .flight .pick, .table')) {
  const here = row.querySelector('[aria-current]');
  if (here) row.scrollLeft = here.offsetLeft - row.offsetLeft - (row.clientWidth - here.offsetWidth) / 2;
  more(row);
}

// What holds for the whole site: the language of the code, and how large a display is drawn.
const settings = document.getElementById('settings');
const SIZES = [['', 'Full'], ['desk', 'Three quarters'], ['half', 'Half']];
const inCode = select({ label: 'Code language', options: LANGUAGES, value: getLanguage(), onpick: setLanguage });
onLanguage(inCode.set);
const size = select({
  label: 'Size of the examples',
  options: SIZES,
  value: document.documentElement.dataset.size ?? '',
  onpick: (next) => {
    keep('size', next);
    if (next) document.documentElement.dataset.size = next;
    else delete document.documentElement.dataset.size;
    document.querySelectorAll('.stage').forEach(fit);
  },
});
const MODES = [['', 'Dark, as in the cabin'], ['white', 'White']];
const turns = document.querySelectorAll('[data-mode-to]');
/** Every display on the page, dark or white. The class of none of them changes: the page says it once, and site/build.mjs has the rule. */
const setMode = (next) => {
  keep('mode', next);
  if (next) document.documentElement.dataset.mode = next;
  else delete document.documentElement.dataset.mode;
  mode.set(next);
  for (const button of turns) button.setAttribute('aria-pressed', String(button.dataset.modeTo === next));
};
const mode = select({ label: 'Displays', options: MODES, value: '', onpick: setMode });
for (const button of turns) button.addEventListener('click', () => setMode(button.dataset.modeTo));
setMode(document.documentElement.dataset.mode ?? '');
settings.querySelector('[data-global]').append(...[['Code language', inCode], ['Displays', mode], ['Size of the examples', size]].map(([words, control]) => el('div', { class: 'set-row' }, el('span', { class: 'label' }, words), control)));
document.querySelectorAll('[data-config]').forEach((root) => configurator(root, settings));

/** The smallest a bar is drawn on its own. Under that nobody can read its words, so the rest of it scrolls into view. */
const LEAST = 0.5;
// A bar is made for a screen 1920 wide. In a preview it is drawn smaller, the way a display would draw it, until it fits.
function fit(stage) {
  stage.style.removeProperty('--spx-u');
  stage.style.removeProperty('--spx-type-floor');
  const { paddingLeft, paddingRight } = getComputedStyle(stage);
  const room = stage.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const unit = parseFloat(getComputedStyle(stage).getPropertyValue('--spx-u')) || 1;
  const wide = (child) => {
    if (child.localName === 'spx-bar') return 1920 * unit;
    // A dock is as wide as its row, and what hangs out on the left of a row in the middle is in no scrollWidth.
    if (child.localName === 'spx-dock') return child.shadowRoot.querySelector('nav')?.offsetWidth ?? 0;
    return Math.max(child.offsetWidth, child.scrollWidth);
  };
  const widest = Math.max(0, ...[...stage.children].map(wide));
  if (widest <= room + 1) return;
  const bar = [...stage.children].some(({ localName }) => localName === 'spx-bar');
  stage.style.setProperty('--spx-u', `${Math.max(bar ? Math.min(LEAST, unit) : 0, (unit * room) / widest)}px`);
  stage.style.setProperty('--spx-type-floor', '0px');
}
const shrink = (face) => {
  const box = { width: face.clientWidth - 32, height: face.clientHeight - 32 };
  let unit = 0.75;
  // Words wrap at some sizes and not at others, so the second round measures what the first one made.
  for (let round = 0; round < 3; round++) {
    face.style.setProperty('--spx-u', `${unit}px`);
    const child = face.firstElementChild;
    const size = { width: Math.max(child.offsetWidth, child.scrollWidth), height: child.offsetHeight };
    const by = Math.min(1, box.width / size.width, box.height / size.height);
    if (by > 0.99) break;
    unit *= by;
  }
};
// Fitting changes a stage's height, so it waits for the next frame: Safari reports a loop when an observed box resizes itself.
const sizes = new ResizeObserver((entries) =>
  requestAnimationFrame(() => entries.forEach(({ target }) => target.lastWidth !== target.clientWidth && ((target.lastWidth = target.clientWidth), fit(target)))),
);
customElements.whenDefined('spx-timeline').then(async () => {
  // An element draws a moment after it is defined, and has no width before that.
  await Promise.all([...document.querySelectorAll('.doc .stage *')].map((node) => node.updateComplete));
  document.querySelectorAll('.doc .stage').forEach((stage) => {
    stage.lastWidth = stage.clientWidth;
    fit(stage);
    sizes.observe(stage);
  });
  // Every example has its height now, so the room that was held for it can go.
  requestAnimationFrame(() => (document.documentElement.dataset.drawn = ''));
  // A card on the index holds the real component, small enough to fit both ways.
  const faces = new ResizeObserver((entries) => requestAnimationFrame(() => entries.forEach(({ target }) => shrink(target))));
  document.querySelectorAll('.face.small').forEach((face) => faces.observe(face));
});
document.querySelectorAll('[data-readings]').forEach(readings);
document.querySelectorAll('[data-cabin]').forEach(cabin);
document.querySelectorAll('[data-count]').forEach(count);
document.querySelectorAll('[data-draft]').forEach(draft);
document.querySelectorAll('.show > spx-display, .show .screens > spx-display').forEach(fly);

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

// Four seconds of the reading test. Where a person asks for less motion the words stay put and show how far they would go.
document.querySelectorAll('[data-shake]').forEach((button) => {
  const words = button.closest('figure').querySelector('.shaken');
  const set = (on) => {
    button.setAttribute('aria-pressed', on);
    words.classList.toggle('on', on);
  };
  button.addEventListener('click', () => set(!words.classList.contains('on')));
  words.addEventListener('animationend', () => set(false));
});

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
