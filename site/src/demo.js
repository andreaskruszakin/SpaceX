// What a component does by itself: the states in demos.js one after another. The one on its own page goes through them once, when it is first
// seen. One on a card of the index does while the pointer is on the card. Both end as they began.
import { DEMOS } from './demos.js';
import { find, set } from './dom.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const PAUSE = 1100;

export const rehearse = (root) => {
  const steps = DEMOS[root.dataset.demo ?? location.pathname.split('/').at(-2)];
  if (!steps) return;
  const page = 'config' in root.dataset;
  const stage = page ? root.querySelector('.stage') : root;
  let before;
  let timer;
  /** On its own page the controls and the code beside the element go along with it. */
  const put = (on, name, value) => {
    set(find(stage, on), name, value);
    if (page) root.dispatchEvent(new CustomEvent('plays', { detail: { on, name, value } }));
  };
  const stop = () => {
    clearTimeout(timer);
    before?.forEach(([on, name, value]) => put(on, name, value));
    before = undefined;
    stage.style.removeProperty('min-height');
  };
  const go = (i, again) => {
    if (i === steps.length) {
      stop();
      if (again) timer = setTimeout(() => start(again), PAUSE);
      return;
    }
    const { on, for: long = PAUSE, ...values } = steps[i];
    const node = find(stage, on);
    for (const [name, value] of node ? Object.entries(values) : []) {
      if (!before.some(([other, known]) => other === on && known === name)) before.push([on, name, node.getAttribute(name) === '' || node.getAttribute(name)]);
      put(on, name, value);
    }
    timer = setTimeout(() => go(i + 1, again), long);
  };
  const start = (again) => {
    stop();
    before = [];
    // What leaves and comes back leaves its room, so nothing under it moves.
    stage.style.minHeight = getComputedStyle(stage).height;
    go(0, again);
  };
  if (page) {
    // Somebody at the element or at its controls has it to themselves, from then on.
    let taken = calm.matches;
    const take = () => {
      taken = true;
      stop();
    };
    for (const place of [stage, root.querySelector('.panel')]) for (const event of ['pointerdown', 'focusin', 'click']) place.addEventListener(event, take, { capture: true });
    new IntersectionObserver(([entry], watch) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      timer = setTimeout(() => taken || start(), 500);
    }, { threshold: 0.5 }).observe(stage);
  } else {
    const card = root.closest('li');
    card.addEventListener('pointerenter', ({ pointerType }) => pointerType === 'mouse' && !calm.matches && start(true));
    card.addEventListener('pointerleave', stop);
    card.addEventListener('focusin', () => card.matches(':has(:focus-visible)') && !calm.matches && start(true));
    card.addEventListener('focusout', stop);
  }
};
