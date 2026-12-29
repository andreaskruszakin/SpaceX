// The panel over every component page: the element, its attributes as controls, and the markup they make.
import { code } from './code.mjs';

const ICONS_SHOWN = 12;
const el = (tag, attributes = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value !== undefined && value !== false) node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children);
  return node;
};
/** The browser writes JSON in an attribute as &quot;. A person writes it in single quotes. */
const tidy = (html) => html.replaceAll('=""', '').replace(/="([^"]*&quot;[^"]*)"/g, (_, value) => `='${value.replaceAll('&quot;', '"')}'`).trim();

export const configurator = (root) => {
  const parts = JSON.parse(root.dataset.config);
  const source = root.querySelector('template').content;
  const stage = el('div', { class: 'stage qd' });
  const markup = el('div', { class: 'markup' });
  const panel = el('div', { class: 'panel' });
  stage.append(source.cloneNode(true));
  root.append(el('div', { class: 'view-and-code' }, stage, markup), panel);

  let part = parts.find(({ tag }) => source.querySelector(tag)) ?? parts[0];
  const inSource = () => source.querySelector(part.tag);
  const onStage = () => stage.querySelector(part.tag);

  const print = () => {
    const holder = document.createElement('div');
    holder.append(source.cloneNode(true));
    markup.innerHTML = code(tidy(holder.innerHTML), 'html');
  };
  const set = (name, value) => {
    for (const node of [inSource(), onStage()]) {
      if (value === undefined || value === '' || value === false) node.removeAttribute(name);
      else node.setAttribute(name, value === true ? '' : value);
    }
    print();
  };
  const now = (attribute) => inSource().getAttribute(attribute.name) ?? undefined;
  const fallback = (attribute) => (attribute.default ?? '').replace(/^'|'$/g, '');

  const choices = (attribute) => {
    const icons = attribute.values.length > ICONS_SHOWN;
    const current = now(attribute) ?? fallback(attribute);
    const press = (button, value) => {
      const off = icons && button.getAttribute('aria-pressed') === 'true' && attribute.name === 'icon';
      for (const other of button.parentElement.children) other.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', String(!off));
      set(attribute.name, off ? undefined : value);
    };
    return el('div', { class: icons ? 'glyphs' : 'choices', role: 'group', 'aria-label': attribute.name }, ...attribute.values.map((value) => {
      const button = el('button', { type: 'button', 'aria-pressed': String(value === current), 'aria-label': icons ? value : undefined, title: icons ? value : undefined }, icons ? el('qd-icon', { name: value }) : value);
      button.addEventListener('click', () => press(button, value));
      return button;
    }));
  };

  const flag = (attribute) => {
    const button = el('button', { type: 'button', role: 'switch', class: 'switch', 'aria-checked': String(inSource().hasAttribute(attribute.name)), 'aria-label': attribute.name });
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-checked') !== 'true';
      button.setAttribute('aria-checked', String(on));
      set(attribute.name, on);
    });
    return button;
  };

  const number = (attribute) => {
    const input = el('input', { type: 'text', inputmode: 'decimal', value: now(attribute) ?? '', placeholder: fallback(attribute) || 'none', 'aria-label': attribute.name });
    const step = (by) => {
      const from = Number(input.value || fallback(attribute) || 0);
      const size = Number.isInteger(from) ? 1 : 10 ** -(String(from).split('.')[1]?.length ?? 1);
      input.value = String(Number((from + by * size).toFixed(6)));
      set(attribute.name, input.value);
    };
    input.addEventListener('input', () => (input.value.trim() === '' || Number.isFinite(Number(input.value))) && set(attribute.name, input.value.trim()));
    input.addEventListener('keydown', (event) => {
      const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];
      if (!by) return;
      event.preventDefault();
      step(event.shiftKey ? by * 10 : by);
    });
    return el('div', { class: 'number' }, input, el('button', { type: 'button', 'aria-label': `Less ${attribute.name}`, onclick: () => step(-1) }, '−'), el('button', { type: 'button', 'aria-label': `More ${attribute.name}`, onclick: () => step(1) }, '+'));
  };

  const words = (attribute) => el('input', { type: 'text', value: now(attribute) ?? '', placeholder: fallback(attribute) || 'none', 'aria-label': attribute.name, oninput: ({ target }) => set(attribute.name, target.value) });

  const fill = () => {
    const rows = part.attributes.map((attribute) => {
      const control = { enum: choices, boolean: flag, number, string: words }[attribute.type](attribute);
      return el('div', { class: `row ${attribute.type}`, title: attribute.description }, el('span', { class: 'label' }, attribute.name), control);
    });
    const tags = parts.length > 1 ? [el('div', { class: 'choices tags', role: 'group', 'aria-label': 'Element' }, ...parts.map((item) => {
      const button = el('button', { type: 'button', 'aria-pressed': String(item === part) }, item.tag);
      button.disabled = !source.querySelector(item.tag);
      button.addEventListener('click', () => {
        part = item;
        fill();
      });
      return button;
    }))] : [el('p', { class: 'tag' }, part.tag)];
    panel.replaceChildren(...tags, ...(rows.length ? rows : [el('p', { class: 'none' }, 'Nothing to set. It takes its content from its slots.')]));
  };
  fill();
  print();
};
