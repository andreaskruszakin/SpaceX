/** One element, its attributes and what is in it. A name that starts with `on` is a listener. */
export const el = (tag, attributes = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value !== undefined && value !== false) node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children);
  return node;
};
/** The element that a piece of our own HTML stands for. */
export const drawn = (html) => {
  const holder = document.createElement('template');
  holder.innerHTML = html;
  return holder.content.firstElementChild;
};
/**
 * Writes the list on the left of a system's screen: `[part, words, caution]` for each row. It touches the page only when the list says
 * something else, so a screen reader isn't sent back to its start.
 */
export const lister = (list) => {
  const row = list.firstElementChild.cloneNode(true);
  let written = '';
  return (rows) => {
    const text = JSON.stringify(rows);
    if (text === written) return;
    written = text;
    list.replaceChildren(...rows.map(([part, words, caution]) => {
      const item = row.cloneNode(true);
      const icon = item.querySelector('spx-icon');
      icon.status = caution ? 'caution' : 'neutral';
      icon.label = caution ? 'caution' : 'fine';
      icon.nextSibling.data = part;
      const small = item.querySelector('small');
      if (words) (small ?? item.appendChild(document.createElement('small'))).textContent = words;
      else small?.remove();
      return item;
    }));
    if (!rows.length) list.append(Object.assign(document.createElement('li'), { textContent: 'No cautions' }));
  };
};
export const icon = (d) => drawn(`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`);
export const DOWN = 'm5 7.5 5 5 5-5';
export const TICK = 'm4 10.5 4 4 8-9';
export const CLOSE = 'm4.5 4.5 11 11M15.5 4.5l-11 11';

/** Says on which side a row that scrolls has more. The stylesheet fades that end. */
export const more = (row) => {
  const say = () => (row.dataset.more = [row.scrollLeft > 1 && 'before', row.scrollLeft < row.scrollWidth - row.clientWidth - 1 && 'after'].filter(Boolean).join(' '));
  if (row.dataset.more === undefined) {
    row.addEventListener('scroll', say, { passive: true });
    new ResizeObserver(say).observe(row);
  }
  say();
};

/** Puts something open in the top layer under what opened it, or above when there is no room below. */
export const place = (pop, by, { wide = false } = {}) => {
  const from = by.getBoundingClientRect();
  if (wide) pop.style.width = `${from.width}px`;
  const { width, height } = pop.getBoundingClientRect();
  const under = from.bottom + 4 + height <= innerHeight - 8;
  pop.style.margin = '0';
  pop.style.position = 'fixed';
  pop.style.inset = 'auto';
  pop.style.left = `${Math.max(8, Math.min(from.left, innerWidth - width - 8))}px`;
  pop.style.top = `${under ? from.bottom + 4 : Math.max(8, from.top - 4 - height)}px`;
  pop.style.transformOrigin = under ? 'top' : 'bottom';
};

/** The element a step of a demo is for: the one it names, or else the first of ours. */
export const find = (root, selector) => (selector ? root.querySelector(selector) : [...root.querySelectorAll('*')].find(({ localName }) => localName.startsWith('spx-')));
/** An attribute as somebody would write it: `true` is its name alone, and nothing at all takes it off. */
export const set = (node, name, value) => (value === undefined || value === null || value === '' || value === false ? node.removeAttribute(name) : node.setAttribute(name, value === true ? '' : value));

/** What a person chose, kept for the next page. Private windows can refuse, and then it lasts for this one. */
export const keep = (key, value) => {
  try {
    if (value === undefined) return localStorage.getItem(key) ?? undefined;
    if (value === '') localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
  return value;
};
