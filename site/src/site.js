// What every page has: the menu on a phone, the search, the list of what is on the page, the stars, and the way from one page to the next.
import { el, keep, more } from './dom.js';

const root = document.documentElement;
const narrow = matchMedia('(max-width: 999.98px)');

// On a phone the menu is a sheet over the page. It takes the focus with it, and gives it back.
const menu = document.getElementById('menu');
const shade = el('div', { class: 'shade', hidden: true, onclick: () => sheet(false) });
const opener = document.querySelector('.c-bar [data-menu]');
document.body.append(shade);
const sheet = (open) => {
  root.toggleAttribute('data-menu', open);
  opener.setAttribute('aria-expanded', String(open));
  shade.hidden = !open;
  if (open) menu.scrollTop = 0;
  for (const part of document.querySelectorAll('.c-main, .c-top, .c-bar')) part.inert = open;
  (open ? menu.querySelector('.shut') : opener).focus({ preventScroll: true });
};
document.addEventListener('click', ({ target }) => target.closest?.('[data-menu]:not(html)') && sheet(!root.hasAttribute('data-menu')));
document.addEventListener('keydown', (event) => event.key === 'Escape' && !event.defaultPrevented && root.hasAttribute('data-menu') && !document.querySelector('dialog[open]') && sheet(false));
narrow.addEventListener('change', () => root.hasAttribute('data-menu') && sheet(false));
// Coming back with the back button brings a page that was left with its sheet open.
addEventListener('pageshow', ({ persisted }) => {
  if (!persisted) return;
  if (root.hasAttribute('data-menu')) sheet(false);
  for (const picture of document.querySelectorAll('.face, .stage, .show')) picture.style.removeProperty('view-transition-name');
});
// The menu keeps its place from page to page.
addEventListener('pagehide', () => {
  try {
    sessionStorage.setItem('menu', `${menu.dataset.place} ${Math.round(menu.scrollTop)}`);
  } catch {}
});
// The picture on a card grows into the element on the page it leads to. A browser that can't do it opens the page as it always has.
addEventListener('pageswap', ({ viewTransition, activation }) => {
  if (!viewTransition || !activation?.entry?.url) return;
  const card = [...document.querySelectorAll('.faces a')].find(({ href }) => href === activation.entry.url);
  if (!card) return;
  // Only one thing can carry the name, and the element this page is about had it.
  for (const own of document.querySelectorAll('.config .stage, .show')) own.style.setProperty('view-transition-name', 'none');
  card.closest('li').querySelector('.face')?.style.setProperty('view-transition-name', 'stage');
});

// The search comes when somebody is about to use it.
const find = document.querySelector('[data-search]');
const search = () => import('./search.js');
for (const event of ['pointerenter', 'focus']) find.addEventListener(event, () => search().then(({ warm }) => warm()), { once: true });
find.addEventListener('click', () => search().then(({ open }) => open()));
find.querySelector('kbd').textContent = /Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
addEventListener('keydown', (event) => {
  const typing = /^(input|textarea|select)$/i.test(event.target.localName ?? '') || event.target.isContentEditable;
  if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey)) {
    event.preventDefault();
    search().then(({ open }) => open());
  }
});

/** The list of what is on the page follows the reader: one mark glides to the part that has reached the top third of the window. */
const follow = (toc) => {
  const list = toc.querySelector('ul');
  const mark = list.querySelector('.mark');
  const rows = [...list.querySelectorAll('a')].map((link) => [link, document.getElementById(decodeURIComponent(link.hash.slice(1)))]);
  let now;
  let waiting = false;
  const place = () => {
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = now;
    for (const [name, value] of Object.entries({ x: offsetLeft, y: offsetTop, w: offsetWidth, h: offsetHeight })) mark.style.setProperty(`--${name}`, value);
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: offsetLeft - (list.clientWidth - offsetWidth) / 2, behavior: 'smooth' });
  };
  const say = () => {
    waiting = false;
    const line = Math.min(300, innerHeight / 3);
    const tops = rows.map(([, head]) => head.getBoundingClientRect().top);
    let at = Math.max(0, tops.findLastIndex((top) => top < line));
    // The last parts of a page may be too short to ever reach the top. There the one that was asked for counts, or else the last.
    if (scrollY + innerHeight >= root.scrollHeight - 2) {
      const asked = rows.findIndex(([link], i) => link.hash === location.hash && tops[i] < innerHeight);
      at = asked >= 0 && tops[asked] >= 0 ? asked : rows.length - 1;
    }
    if (rows[at][0] === now) return;
    now?.removeAttribute('aria-current');
    now = rows[at][0];
    now.setAttribute('aria-current', 'location');
    place();
  };
  const soon = () => {
    if (!waiting) requestAnimationFrame(say);
    waiting = true;
  };
  say();
  requestAnimationFrame(() => mark.toggleAttribute('data-on', true));
  addEventListener('scroll', soon, { passive: true });
  new ResizeObserver(() => now && place()).observe(list);
  more(list);
};
document.querySelectorAll('.toc').forEach(follow);

// A link to a part that is folded opens it.
const unfold = () => {
  const part = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!part) return;
  for (let at = part.closest('details'); at; at = at.parentElement.closest('details')) at.open = true;
};
addEventListener('hashchange', unfold);
unfold();

// A row wider than its page says on which side there is more.
document.querySelectorAll('.table, .pick').forEach(more);

// A line under the strip on top, once something is under it.
const lift = () => root.toggleAttribute('data-moved', scrollY > 8);
addEventListener('scroll', lift, { passive: true });
lift();

/** Every display on the page, dark or white. The class of none of them changes: the page says it once, and assets.mjs has the rule. */
const turns = document.querySelectorAll('[data-mode-to]');
const turn = (mode) => {
  keep('mode', mode);
  if (mode) root.dataset.mode = mode;
  else delete root.dataset.mode;
  for (const button of turns) button.setAttribute('aria-pressed', String(button.dataset.modeTo === mode));
};
for (const button of turns) button.addEventListener('click', () => turn(button.dataset.modeTo));
if (root.dataset.mode) turn(root.dataset.mode);

document.addEventListener('click', async ({ target }) => {
  const button = target.closest?.('[data-copy], [data-copy-file]');
  if (!button) return;
  const words = button.dataset.words ?? (button.dataset.words = button.textContent);
  try {
    // Safari lets a page write only inside the press, so the clipboard gets the promise of a file and waits for it.
    const file = button.dataset.copyFile;
    const read = async () => {
      const answer = await fetch(file);
      if (!answer.ok) throw new Error(`${file} answered ${answer.status}`);
      return new Blob([await answer.text()], { type: 'text/plain' });
    };
    await (file ? navigator.clipboard.write([new ClipboardItem({ 'text/plain': read() })]) : navigator.clipboard.writeText(button.dataset.copy));
    button.textContent = 'Copied';
  } catch {
    button.textContent = button.dataset.copyFile ? "Couldn't copy" : 'Select it and copy';
  }
  clearTimeout(button.timer);
  button.timer = setTimeout(() => (button.textContent = words), 1400);
});

// How many stars the repo has, asked of GitHub once an hour at most, when the page has nothing else to do. No answer counts as asked.
const HOUR = 36e5;
const stars = document.querySelector('[data-stars]');
const count = async () => {
  const number = stars.querySelector('b');
  const [, asked = 0] = (keep('stars') ?? '').split(' ');
  if (Date.now() - asked < HOUR) return;
  keep('stars', `${number.textContent} ${Date.now()}`);
  // Somebody who leaves the page in the middle of it stops it, and that is no error.
  const repo = await fetch(`https://api.github.com/repos${stars.pathname}`).then((answer) => answer.ok && answer.json()).catch(() => undefined);
  if (!repo) return;
  const { stargazers_count: all } = repo;
  const words = !all ? '' : all < 1000 ? String(all) : `${(all / 1000).toFixed(1).replace('.0', '')}k`;
  keep('stars', `${words} ${Date.now()}`);
  number.textContent = words;
};
addEventListener('load', () => (window.requestIdleCallback ?? setTimeout)(count));
