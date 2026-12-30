// Search over every page. The list is fetched the first time somebody opens it.
import { CLOSE, el, icon } from './dom.js';

const MOST = 30;
const plain = (text) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
let pages;
const load = async (base) => {
  if (pages) return pages;
  const answer = await fetch(`${base}/search.json`);
  if (!answer.ok) throw new Error(String(answer.status));
  const list = await answer.json();
  return (pages = list.map((page) => ({ ...page, title: plain(page.t), all: plain(page.x), heads: page.h.map(([id, words]) => [id, words, plain(words)]) })));
};

/** Every word has to be somewhere on the page. A title counts for more than a heading, and a heading for more than the text. */
const look = (list, asked) => {
  const words = plain(asked).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return list
    .flatMap((page) => {
      let score = 0;
      let head;
      for (const word of words) {
        const inHead = page.heads.find(([, , text]) => text.includes(word));
        const got = page.title === word ? 12 : page.title.startsWith(word) ? 9 : page.title.includes(word) ? 7 : plain(page.s).includes(word) ? 3 : inHead ? 4 : page.all.includes(word) ? 1 : 0;
        if (!got) return [];
        if (inHead && !page.title.includes(word)) head ??= inHead;
        score += got;
      }
      return [{ page, head, score: score - (page.s && page.s !== 'Configurator' ? 0.5 : 0) }];
    })
    .sort((a, b) => b.score - a.score);
};
/** The words around the first match. */
const around = (page, asked) => {
  const word = plain(asked).split(/\s+/).find((item) => page.all.includes(item));
  const at = word ? page.all.indexOf(word) : 0;
  const from = at < 50 ? 0 : page.x.indexOf(' ', at - 40) + 1;
  return `${from ? '… ' : ''}${page.x.slice(from, from + 120)}`;
};
const marked = (text, asked) => {
  const words = asked.trim().split(/\s+/).filter(Boolean).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return [text];
  return text.split(new RegExp(`(${words.join('|')})`, 'gi')).map((part, i) => (i % 2 ? el('mark', {}, part) : part));
};

export const search = (opener) => {
  const { base } = document.body.dataset;
  let dialog;
  let input;
  let found;
  let tabs;
  let category = '';
  let rows = [];
  let at = -1;

  const move = (i) => {
    rows[at]?.removeAttribute('data-at');
    if (!rows.length) return input.removeAttribute('aria-activedescendant');
    at = (i + rows.length) % rows.length;
    rows[at].dataset.at = '';
    input.setAttribute('aria-activedescendant', rows[at].id);
    rows[at].scrollIntoView({ block: 'nearest' });
  };
  const show = async () => {
    let list;
    try {
      list = await load(base);
    } catch {
      rows = [];
      found.replaceChildren(el('div', { class: 'empty', role: 'status' }, 'The list of pages didn\'t load.', el('button', { class: 'button', type: 'button', onclick: show }, 'Try again')));
      return;
    }
    const asked = input.value;
    const all = look(list, asked);
    const groups = [...new Set(all.map(({ page }) => page.c))];
    if (!groups.includes(category)) category = '';
    tabs.hidden = groups.length < 2;
    tabs.replaceChildren(...['', ...groups].map((name) => el('button', { type: 'button', 'aria-pressed': String(name === category), onclick: async () => { category = name; await show(); tabs.querySelector('[aria-pressed="true"]').focus(); } }, name || 'All')));
    const some = (category ? all.filter(({ page }) => page.c === category) : all).slice(0, MOST);
    rows = [];
    at = -1;
    if (!asked.trim()) {
      // Nothing typed yet: the places people start from.
      const starts = ['developing/introduction/', 'components/introduction/', 'templates/introduction/', 'agents/introduction/', 'evidence/closeness/'];
      const wanted = starts.map((path) => list.find((page) => page.u === path)).filter(Boolean);
      found.replaceChildren(...wanted.map((page) => row({ page }, '')));
      return;
    }
    if (!some.length) {
      found.replaceChildren(el('div', { class: 'empty', role: 'status' }, `Nothing here matches "${asked.trim()}".`, el('a', { class: 'button', href: `${base}/components/introduction/` }, 'See the components')));
      return;
    }
    const order = [...new Set(some.map(({ page }) => page.c))];
    found.replaceChildren(...order.flatMap((name) => [el('h3', {}, name), ...some.filter(({ page }) => page.c === name).map((item) => row(item, asked))]));
    move(0);
  };
  const row = ({ page, head }, asked) => {
    const title = `${page.t}${page.s && page.s !== 'Configurator' ? `: ${page.s}` : ''}`;
    const link = el('a', { href: `${base}/${page.u}${head ? `#${head[0]}` : ''}`, id: `found-${rows.length}`, tabindex: '-1' }, el('div', {}, ...marked(title, asked)), el('span', {}, ...marked(head ? head[1] : around(page, asked), asked)));
    const i = rows.push(link) - 1;
    link.addEventListener('pointermove', () => at !== i && move(i));
    link.addEventListener('click', () => dialog.close());
    return link;
  };
  const make = () => {
    // A native search field keeps the first Escape to empty itself, and here Escape closes.
    input = el('input', { class: 'entry', type: 'text', role: 'searchbox', placeholder: 'Search', 'aria-label': 'Search', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-controls': 'found', enterkeyhint: 'go' });
    found = el('div', { class: 'found', id: 'found', tabindex: '-1' });
    tabs = el('div', { class: 'pick', role: 'group', 'aria-label': 'Show only', hidden: true });
    dialog = el('dialog', { class: 'search', 'aria-label': 'Search' }, el('div', { class: 'search-top' }, input, el('button', { class: 'tool', type: 'button', 'aria-label': 'Close the search', onclick: () => dialog.close() }, icon(CLOSE))), tabs, found);
    input.addEventListener('input', show);
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        input.focus();
        move(at + (event.key === 'ArrowDown' ? 1 : -1));
      } else if (event.key === 'Enter' && event.target === input && rows[at]) {
        event.preventDefault();
        rows[at].click();
      }
    });
    // A press on the dark around it closes it.
    dialog.addEventListener('pointerdown', (event) => event.target === dialog && dialog.close());
    document.body.append(dialog);
  };
  const open = () => {
    if (!dialog) make();
    if (dialog.open) return;
    dialog.showModal();
    input.select();
    show();
  };

  opener.addEventListener('click', open);
  const mac = /Mac|iP/.test(navigator.platform);
  const hint = opener.querySelector('kbd');
  hint.textContent = mac ? '⌘K' : 'Ctrl K';
  hint.hidden = matchMedia('(pointer: coarse)').matches;
  addEventListener('keydown', (event) => {
    const typing = /^(input|textarea|select)$/i.test(event.target.localName ?? '') || event.target.isContentEditable;
    if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey)) {
      event.preventDefault();
      open();
    }
  });
};
