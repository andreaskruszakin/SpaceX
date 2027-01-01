// The live examples on the pages: their size, their code, the controls beside the first one, and what they do by themselves.
import { configurator } from './config.js';
import { craft } from './craft.js';
import { rehearse } from './demo.js';
import { more } from './dom.js';
import { drawn } from './drawn.js';
import { fly, jump, leave } from './flight.js';
import { play } from './play.js';
import { measured, readings } from './readings.js';

for (const square of document.querySelectorAll('.tokens.motion .draw')) square.addEventListener('click', () => square.toggleAttribute('data-moved'));
document.querySelectorAll('[data-play]').forEach(play);
document.querySelectorAll('[data-readings]').forEach(readings);
document.querySelectorAll('[data-config]').forEach(configurator);
// Before anything flies, because it keeps a copy of the screen as it was.
document.querySelectorAll('[data-measured]').forEach(measured);
document.querySelectorAll('.show > spx-display, .show .screens > spx-display, .show spx-cockpit > spx-display').forEach((display) => fly(display));
// A launch and a docking mechanism go to any of their moments, and the handle takes the craft off its rocket.
const moments = document.querySelector('[data-moments]');
if (moments) {
  more(moments);
  const display = document.querySelector('.show > spx-display');
  const handle = document.querySelector('.show spx-handle');
  handle?.addEventListener('release', () => leave(display));
  moments.addEventListener('click', ({ target }) => {
    if (!target.dataset.moment) return;
    if (handle) handle.released = false;
    jump(display, target.dataset.moment);
  });
}

/** The smallest a bar and a row of seats are drawn on a phone. Under that nobody can tell their glyphs, so the rest scrolls into view. On a
 *  wider page they always fit. */
const LEAST = { 'spx-bar': 0.4, 'spx-seats': 0.46 };
const phone = matchMedia('(max-width: 600px)');
// A bar is made for a screen 1920 wide. In a preview it is drawn smaller, the way a display would draw it, until it fits.
const fit = (stage) => {
  stage.style.removeProperty('--spx-u');
  stage.style.removeProperty('--spx-type-floor');
  const { paddingLeft, paddingRight } = getComputedStyle(stage);
  const room = stage.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const unit = parseFloat(getComputedStyle(stage).getPropertyValue('--spx-u')) || 1;
  const wide = (child) => {
    // A dock is as wide as its row, and what hangs out on the left of a row in the middle is in no scrollWidth.
    if (child.localName === 'spx-dock') return child.shadowRoot.querySelector('nav')?.offsetWidth ?? 0;
    return Math.max(child.offsetWidth, child.scrollWidth);
  };
  const widest = Math.max(0, ...[...stage.children].map(wide));
  if (widest <= room + 1) return;
  const least = phone.matches ? Math.max(0, ...[...stage.children].map(({ localName }) => LEAST[localName] ?? 0)) : 0;
  stage.style.setProperty('--spx-u', `${Math.max(Math.min(least, unit), (unit * room) / widest)}px`);
  stage.style.setProperty('--spx-type-floor', '0px');
};
/** The components on the cards of an index, each drawn small enough for its card. All are measured, then all are set, so the page is laid
 *  out three times and not three times for every card. */
const shrink = (faces) => {
  let left = faces.map((face) => ({ face, child: face.firstElementChild, unit: 0.75, width: face.clientWidth - 32, height: face.clientHeight - 32 }));
  // Words wrap at some sizes and not at others, so the second round measures what the first one made.
  for (let round = 0; round < 3 && left.length; round++) {
    for (const { face, unit } of left) face.style.setProperty('--spx-u', `${unit}px`);
    const by = left.map(({ child, width, height }) => Math.min(1, width / Math.max(child.offsetWidth, child.scrollWidth), height / child.offsetHeight));
    left.forEach((item, i) => (item.unit *= by[i]));
    left = left.filter((_, i) => by[i] <= 0.99);
  }
  for (const { face, unit } of left) face.style.setProperty('--spx-u', `${unit}px`);
};
// Fitting changes a stage's height, so it waits for the next frame: Safari reports a loop when an observed box resizes itself.
const later = (act) => {
  const widths = new WeakMap();
  return new ResizeObserver((entries) => {
    const changed = entries.map(({ target }) => target).filter((target) => widths.get(target) !== target.clientWidth);
    for (const target of changed) widths.set(target, target.clientWidth);
    if (changed.length) requestAnimationFrame(() => act(changed));
  });
};
drawn(() => {
  const stages = document.querySelectorAll('.stage');
  stages.forEach(fit);
  const resized = later((some) => some.forEach(fit));
  stages.forEach((stage) => resized.observe(stage));
  const faces = [...document.querySelectorAll('.face.small')];
  if (faces.length) shrink(faces);
  const cards = later(shrink);
  faces.forEach((face) => cards.observe(face));
  document.querySelectorAll('[data-demo], [data-config]').forEach(rehearse);
  if (document.querySelector('spx-model, spx-seat, spx-docking-camera, spx-cockpit')) craft();
});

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
