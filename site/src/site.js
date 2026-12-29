import { cabin } from './cabin.js';
import { configurator } from './config.js';
import { fly } from './flight.js';
import { readings } from './readings.js';

const menu = document.querySelector('.s-menu');
menu?.addEventListener('click', () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true')));
if (matchMedia('(max-width: 1000px)').matches) document.querySelector('.s-side details')?.removeAttribute('open');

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

// Which heading is on screen, in the list on the right.
const links = [...document.querySelectorAll('.s-here a')];
if (links.length) {
  const mark = () => {
    const heads = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
    const at = heads.findLastIndex((head) => head && head.getBoundingClientRect().top < 140);
    links.forEach((link, i) => link.toggleAttribute('data-at', i === Math.max(0, at)));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}

document.querySelectorAll('[data-config]').forEach(configurator);

// A bar is made for a screen 1920 wide. In a preview it is drawn smaller, the way a display would draw it, until it fits.
const fit = (stage) => {
  stage.style.removeProperty('--qd-u');
  stage.style.removeProperty('--qd-type-floor');
  const { paddingLeft, paddingRight } = getComputedStyle(stage);
  const room = stage.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const unit = parseFloat(getComputedStyle(stage).getPropertyValue('--qd-u')) || 1;
  const widest = Math.max(0, ...[...stage.children].map((child) => (child.localName === 'qd-bar' ? 1920 * unit : Math.max(child.offsetWidth, child.scrollWidth))));
  if (widest <= room + 1) return;
  stage.style.setProperty('--qd-u', `${(unit * room) / widest}px`);
  stage.style.setProperty('--qd-type-floor', '0px');
};
const shrink = (face) => {
  const box = { width: face.clientWidth - 32, height: face.clientHeight - 32 };
  let unit = 0.75;
  // Words wrap at some sizes and not at others, so the second round measures what the first one made.
  for (let round = 0; round < 3; round++) {
    face.style.setProperty('--qd-u', `${unit}px`);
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
customElements.whenDefined('qd-button').then(() => {
  document.querySelectorAll('.doc .stage').forEach((stage) => {
    stage.lastWidth = stage.clientWidth;
    fit(stage);
    sizes.observe(stage);
  });
  // A card on the index holds the real component, small enough to fit both ways.
  const faces = new ResizeObserver((entries) => requestAnimationFrame(() => entries.forEach(({ target }) => shrink(target))));
  document.querySelectorAll('.face').forEach((face) => faces.observe(face));
});
document.querySelectorAll('[data-readings]').forEach(readings);
document.querySelectorAll('[data-cabin]').forEach(cabin);
document.querySelectorAll('.s-show > qd-display, .s-show .screens > qd-display').forEach(fly);

// The trial on the home page: a trim, the gauge that follows it, and the alert it raises.
const trial = document.querySelector('[data-trial]');
trial?.addEventListener('update', ({ target, detail }) => {
  if (target.localName !== 'qd-stepper') return;
  const gauge = trial.querySelector('qd-gauge');
  gauge.value = detail.value;
  const level = detail.value < 12 ? 'warning' : detail.value < 13.9 ? 'caution' : '';
  const place = trial.querySelector('.alerts');
  if (place.dataset.level === level) return;
  place.dataset.level = level;
  if (!level) return place.replaceChildren();
  const alert = document.createElement('qd-alert');
  alert.status = level;
  alert.textContent = 'Cabin pressure low';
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
