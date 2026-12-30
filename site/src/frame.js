// The menu and the settings: beside the page when there is room, over it when there isn't.
import { el, keep } from './dom.js';

const root = document.documentElement;
const narrow = matchMedia('(max-width: 999.98px)');
const tight = matchMedia('(max-width: 1279.98px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.getElementById('menu');
const settings = document.getElementById('settings');
const page = [document.querySelector('.c-main'), document.querySelector('header')];
/** On a phone the settings cover the lower half, so what they change goes to the top of the other. */
const showStage = () => document.querySelector('.config .play')?.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
const main = page[0];
const shade = el('div', { class: 'shade', hidden: true });
document.body.append(shade);
let opener;

const isOpen = (side) => (side === 'end' ? root.dataset.end === 'open' : narrow.matches ? root.dataset.menu === 'open' : root.dataset.start !== 'closed');
const tell = () => {
  for (const button of document.querySelectorAll('[data-toggle][aria-expanded]')) button.setAttribute('aria-expanded', String(isOpen(button.dataset.toggle)));
  const sheet = narrow.matches && isOpen('start');
  shade.hidden = !sheet;
  for (const part of page) part.inert = sheet;
};
/** Changes the layout at once, then slides the page from where it was, so only a transform moves. */
const slide = (change) => {
  const from = main.getBoundingClientRect().left;
  change();
  tell();
  const by = from - main.getBoundingClientRect().left;
  if (by && !calm.matches && !narrow.matches) main.animate({ transform: [`translateX(${by}px)`, 'none'] }, { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
};

export const toggle = (side, open = !isOpen(side), { save = true } = {}) => {
  if (open === isOpen(side)) return;
  slide(() => {
    if (side === 'end') {
      if (open) root.dataset.end = 'open';
      else delete root.dataset.end;
      if (open && tight.matches && !narrow.matches) root.dataset.start = 'closed';
      if (open && narrow.matches) showStage();
      if (save && !tight.matches && document.querySelector('.config')) keep('settings', open ? '' : 'closed');
    } else if (narrow.matches) {
      if (open) root.dataset.menu = 'open';
      else delete root.dataset.menu;
    } else {
      if (open) delete root.dataset.start;
      else root.dataset.start = 'closed';
      if (open && tight.matches) delete root.dataset.end;
      // The home page starts with it closed, and what is done there says nothing about the pages people read.
      if (save && !document.querySelector('.home')) keep('menu', open ? '' : 'closed');
    }
  });
};

export const frame = () => {
  document.addEventListener('click', ({ target }) => {
    const button = target.closest?.('[data-toggle]');
    if (!button) return;
    const { toggle: side } = button.dataset;
    const open = !isOpen(side);
    if (open) opener = button;
    toggle(side, open);
    const panel = side === 'end' ? settings : menu;
    // A sheet takes the focus with it, and gives it back.
    if (open && (narrow.matches || side === 'end')) panel.querySelector('.shut').focus({ preventScroll: true });
    else if (!open && button.classList.contains('shut')) (opener?.checkVisibility?.() ? opener : document.querySelector(`header [data-toggle="${side}"]`)).focus({ preventScroll: true });
  });
  const shut = (side) => {
    toggle(side, false);
    (opener?.checkVisibility?.() ? opener : document.querySelector(`header [data-toggle="${side}"]`)).focus({ preventScroll: true });
  };
  shade.addEventListener('click', () => shut('start'));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector(':popover-open, dialog[open]')) return;
    if (narrow.matches && isOpen('start')) shut('start');
    else if (isOpen('end') && settings.contains(document.activeElement)) shut('end');
  });
  narrow.addEventListener('change', () => {
    delete root.dataset.menu;
    if (narrow.matches) delete root.dataset.end;
    tell();
  });
  // The menu keeps its place from page to page.
  addEventListener('pagehide', () => {
    try {
      sessionStorage.setItem('menu', JSON.stringify({ open: [...menu.querySelectorAll('details[open]')].map((item) => item.dataset.key), top: menu.scrollTop }));
    } catch {}
  });
  // Coming back with the back button brings a page that was left with its sheet open.
  addEventListener('pageshow', ({ persisted }) => {
    if (!persisted) return;
    delete root.dataset.menu;
    tell();
  });
  tell();
};
