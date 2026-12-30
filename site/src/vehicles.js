// The pages of the vehicles: the line-up, and the views of one of them.
import { code } from './code.mjs';
import { craft, lineUp } from './craft.js';

/** On its own page a vehicle glides from one view to the next, and the code under it is always the pose it has. */
const views = (root) => {
  const model = root.querySelector('spx-model');
  const buttons = [...root.querySelectorAll('[data-view]')];
  const every = new Set(buttons.flatMap(({ dataset }) => Object.keys(JSON.parse(dataset.view))));
  let now = JSON.parse(buttons[0].dataset.view);
  const print = () => {
    const words = Object.entries(now).map(([name, value]) => (value === '' ? ` ${name}` : ` ${name}="${value}"`)).join('');
    const holder = document.createElement('template');
    holder.innerHTML = code(`<spx-model${words} turnable></spx-model>`, 'html');
    root.querySelector('.code').replaceWith(holder.content);
  };
  root.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-view]');
    if (!button) return;
    now = JSON.parse(button.dataset.view);
    for (const each of buttons) each.setAttribute('aria-pressed', String(each === button));
    for (const name of every) {
      if (name in now) model.setAttribute(name, now[name]);
      else model.removeAttribute(name);
    }
    print();
  });
  // Turned by hand it is in none of the views.
  model.addEventListener('update', ({ detail: { yaw, pitch } }) => {
    now = { ...now, yaw: Math.round(yaw), pitch: Math.round(pitch) };
    for (const each of buttons) each.setAttribute('aria-pressed', 'false');
    print();
  });
};

document.querySelectorAll('[data-vehicle]').forEach(views);
lineUp();
craft();
document.documentElement.dataset.drawn = '';
