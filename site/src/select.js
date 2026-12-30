import { DOWN, el, icon, place, TICK } from './dom.js';

let count = 0;
/**
 * A list to pick one thing from, with the whole keyboard of a native one: arrows, Home, End, Enter, Space, Escape, Tab and typing the first letters.
 * Focus stays on the button. `options` are `[value, words]`, and `picture` can draw something in front of the words.
 */
export const select = ({ label, options, value, onpick, picture }) => {
  const id = `list-${++count}`;
  let at = -1;
  let typed = '';
  let timer;
  const now = () => options.findIndex(([key]) => key === value);
  const face = el('span');
  const button = el('button', { type: 'button', class: 'field', role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': label }, face, icon(DOWN));
  const list = el('div', { class: 'pop c-list', id, role: 'listbox', popover: 'auto', 'aria-label': label });
  const rows = options.map(([key, words], i) => {
    const row = el('div', { role: 'option', id: `${id}-${i}`, 'aria-selected': 'false' }, icon(TICK), ...(picture ? [picture(key)].filter(Boolean) : []), words);
    row.addEventListener('click', () => pick(i));
    row.addEventListener('pointermove', () => move(i, false));
    return row;
  });
  list.append(...rows);

  const show = () => {
    const [key, words] = options[now()] ?? ['', ''];
    face.replaceChildren(...(picture ? [picture(key)].filter(Boolean) : []), words);
    rows.forEach((row, i) => row.setAttribute('aria-selected', String(i === now())));
  };
  const move = (i, scroll = true) => {
    rows[at]?.removeAttribute('data-at');
    at = Math.max(0, Math.min(rows.length - 1, i));
    rows[at].dataset.at = '';
    button.setAttribute('aria-activedescendant', rows[at].id);
    if (scroll) rows[at].scrollIntoView({ block: 'nearest' });
  };
  const isOpen = () => list.matches(':popover-open');
  const open = () => {
    list.showPopover({ source: button });
    place(list, button, { wide: true });
    move(Math.max(0, now()));
  };
  const close = () => isOpen() && list.hidePopover();
  const pick = (i) => {
    close();
    if (i === now()) return;
    value = options[i][0];
    show();
    onpick(value);
  };
  list.addEventListener('toggle', ({ newState }) => {
    button.setAttribute('aria-expanded', String(newState === 'open'));
    if (newState !== 'open') button.removeAttribute('aria-activedescendant');
  });
  // The list closes by itself on a press outside it, and the button is outside it. Without this the same press would open it again.
  let wasOpen = false;
  button.addEventListener('pointerdown', () => (wasOpen = isOpen()));
  button.addEventListener('click', ({ detail }) => {
    if (detail && wasOpen) close();
    else if (!isOpen()) open();
    wasOpen = false;
  });
  list.addEventListener('pointerdown', (event) => event.preventDefault());
  button.addEventListener('keydown', (event) => {
    const { key } = event;
    if (event.metaKey || event.ctrlKey) return;
    const steps = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1, PageDown: at + 8, PageUp: at - 8 };
    if (key in steps) {
      event.preventDefault();
      if (!isOpen()) open();
      else move(steps[key]);
    } else if ((key === 'Enter' || (key === ' ' && !typed)) && isOpen()) {
      event.preventDefault();
      pick(at);
    } else if (key === 'Escape' && isOpen()) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (key === 'Tab') close();
    else if (key.length === 1 && key !== ' ') {
      if (!isOpen()) open();
      clearTimeout(timer);
      timer = setTimeout(() => (typed = ''), 600);
      typed += key.toLowerCase();
      // The same letter again goes to the next one that starts with it.
      const again = [...typed].every((letter) => letter === typed[0]);
      const wanted = again ? typed[0] : typed;
      const from = at + (again ? 1 : 0);
      const found = [...rows.keys()].map((i) => (from + i) % rows.length).find((i) => options[i][1].toLowerCase().startsWith(wanted));
      if (found !== undefined) move(found);
    }
  });
  button.addEventListener('blur', close);
  show();
  const root = el('div', {}, button, list);
  /** Changes what is shown without calling `onpick`. */
  root.set = (next) => {
    value = next;
    show();
  };
  return root;
};
