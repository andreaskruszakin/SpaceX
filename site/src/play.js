// The code under a live example, in the language this person reads.
import { code } from './code.mjs';
import { keep } from './dom.js';
import { react, vue } from './frameworks.js';

export const LANGUAGES = [['html', 'HTML'], ['react', 'React'], ['vue', 'Vue']];
const WRITE = { html: (html) => [html, 'html'], react: (html) => [react(html), 'tsx'], vue: (html) => [vue(html), 'html'] };
const saved = keep('code');
let language = WRITE[saved] ? saved : 'html';
const plays = new Map();
const watchers = new Set();

const print = (play) => {
  const [source, kind] = WRITE[language](plays.get(play));
  const holder = document.createElement('template');
  holder.innerHTML = code(source, kind);
  const old = play.querySelector('.code');
  const { scrollTop } = old;
  old.replaceWith(holder.content);
  play.querySelector('.code').scrollTop = scrollTop;
  for (const button of play.querySelectorAll('[data-code]')) button.setAttribute('aria-pressed', String(button.dataset.code === language));
};
/** New HTML for one example. */
export const setSource = (play, html) => {
  plays.set(play, html);
  print(play);
};
export const getLanguage = () => language;
export const setLanguage = (next) => {
  language = next;
  keep('code', next === 'html' ? '' : next);
  plays.forEach((_, play) => print(play));
  watchers.forEach((watch) => watch(next));
};
export const onLanguage = (watch) => watchers.add(watch);

export const play = (root) => {
  plays.set(root, root.querySelector('.copy').dataset.copy);
  if (language !== 'html') print(root);
  root.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-code]');
    if (!button) return;
    // The page grows or shrinks above and below, and what was pressed stays under the pointer.
    const at = button.getBoundingClientRect().top;
    setLanguage(button.dataset.code);
    scrollBy({ top: button.getBoundingClientRect().top - at, behavior: 'instant' });
  });
};
