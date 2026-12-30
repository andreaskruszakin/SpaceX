// The settings of a component page: every attribute of every element on the stage, as a control, and the code they make.
import { DOWN, el, icon, INFO, place } from './dom.js';
import { setSource } from './play.js';
import { select } from './select.js';

/** The browser escapes more than a person would: an empty attribute, a sign in a value, JSON in double quotes. */
const tidy = (html) =>
  html
    .replace(/="([^"]*)"/g, (_, value) => {
      if (!value) return '';
      const words = value.replaceAll('&lt;', '<').replaceAll('&gt;', '>');
      return words.includes('&quot;') && !words.includes("'") ? `='${words.replaceAll('&quot;', '"')}'` : `="${words}"`;
    })
    .trim();

export const configurator = (root, panel) => {
  const parts = JSON.parse(root.dataset.config);
  const play = root.querySelector('.play');
  const stage = play.querySelector('.stage');
  const first = play.querySelector('.copy').dataset.copy;
  const source = document.createElement('template');
  source.innerHTML = first;
  const cards = el('div', { class: 'settings-cards' });
  panel.append(cards);

  const card = (part, open) => {
    const both = () => [source.content.querySelector(part.tag), stage.querySelector(part.tag)];
    const [node] = both();
    const change = (act) => {
      both().forEach(act);
      setSource(play, tidy(source.innerHTML));
    };
    const set = (name, value) => change((item) => (value === undefined || value === '' || value === false ? item.removeAttribute(name) : item.setAttribute(name, value === true ? '' : value)));
    const now = ({ name }) => node.getAttribute(name) ?? undefined;
    const fallback = (attribute) => (attribute.default ?? '').replace(/^'|'$/g, '');

    const controls = {
      enum(attribute) {
        const usual = fallback(attribute);
        const glyphs = attribute.values.length > 12;
        const options = [...(usual ? [] : [['', 'none (default)']]), ...attribute.values.map((value) => [value, value === usual ? `${value} (default)` : value])];
        return select({ label: attribute.name, options, value: now(attribute) ?? usual, onpick: (value) => set(attribute.name, value === usual ? undefined : value), picture: glyphs ? (value) => value && el('spx-icon', { name: value }) : undefined });
      },
      boolean(attribute) {
        const button = el('button', { type: 'button', role: 'switch', class: 'switch', 'aria-checked': String(node.hasAttribute(attribute.name)), 'aria-label': attribute.name });
        button.addEventListener('click', () => {
          const on = button.getAttribute('aria-checked') !== 'true';
          button.setAttribute('aria-checked', String(on));
          set(attribute.name, on);
        });
        return button;
      },
      number(attribute) {
        const usual = fallback(attribute);
        const input = el('input', { class: 'entry', type: 'text', inputmode: 'decimal', value: now(attribute) ?? '', placeholder: usual ? `${usual} (default)` : 'none', 'aria-label': attribute.name });
        const wrong = el('p', { class: 'wrong-value', role: 'status' });
        const isNumber = () => input.value.trim() === '' || Number.isFinite(Number(input.value));
        /** Says it once nothing typed after this could make it a number, or when the field is left with half of one. */
        const judge = (done) => {
          const bad = !isNumber() && (done || !/^\s*-?\d*\.?\d*$/.test(input.value));
          input.setAttribute('aria-invalid', String(bad));
          wrong.textContent = bad ? 'Not a number, so nothing changed.' : '';
        };
        const step = (by) => {
          // Something that isn't a number goes back to the last one that was.
          const typed = [input.value, now(attribute), usual].find((value) => value?.trim() && Number.isFinite(Number(value)));
          const from = Number(typed ?? 0);
          const size = Number.isInteger(from) ? 1 : 10 ** -(String(from).split('.')[1]?.length ?? 1);
          input.value = String(Number((from + by * size).toFixed(6)));
          set(attribute.name, input.value);
          judge();
        };
        input.addEventListener('input', () => {
          if (isNumber()) set(attribute.name, input.value.trim());
          judge();
        });
        input.addEventListener('change', () => judge(true));
        input.addEventListener('keydown', (event) => {
          const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];
          if (!by) return;
          event.preventDefault();
          step(event.shiftKey ? by * 10 : by);
        });
        return el('div', { class: 'number' }, input, el('button', { type: 'button', 'aria-label': `Less ${attribute.name}`, onclick: () => step(-1) }, '−'), el('button', { type: 'button', 'aria-label': `More ${attribute.name}`, onclick: () => step(1) }, '+'), wrong);
      },
      string(attribute) {
        return el('input', { class: 'entry', type: 'text', value: now(attribute) ?? '', placeholder: fallback(attribute) || 'none', 'aria-label': attribute.name, oninput: ({ target }) => set(attribute.name, target.value) });
      },
    };
    const row = (attribute) => {
      const control = controls[attribute.type](attribute);
      const tip = el('div', { class: 'pop tip', popover: 'auto' }, attribute.description.replaceAll('`', ''));
      const why = el('button', { type: 'button', class: 'why-button', 'aria-label': `What ${attribute.name} does` }, icon(INFO));
      why.popoverTargetElement = tip;
      tip.addEventListener('toggle', ({ newState }) => newState === 'open' && place(tip, why));
      const label = el('span', { class: 'label' }, attribute.name, why);
      return el('div', { class: `set-row${attribute.type === 'boolean' ? ' flag' : ''}`, 'data-name': attribute.name }, ...(attribute.type === 'boolean' ? [control, label, tip] : [label, control, tip]));
    };

    // The words inside an element, when it holds words and nothing else.
    const holds = node.childNodes.length === 1 && node.firstChild.nodeType === Node.TEXT_NODE ? node.firstChild.data.trim() : '';
    const words = holds && el('div', { class: 'set-row' }, el('span', { class: 'label' }, 'Words'), el('input', { class: 'entry', type: 'text', value: holds, 'aria-label': 'Words', oninput: ({ target }) => change((item) => (item.textContent = target.value)) }));
    // Yes and no come last, as on Porsche's page, so the fields above them line up.
    const rows = [...part.attributes.filter(({ type }) => type !== 'boolean'), ...part.attributes.filter(({ type }) => type === 'boolean')].map(row);
    if (words) rows.unshift(words);
    const whole = el('details', { class: 'card', open }, el('summary', {}, part.tag, icon(DOWN)), ...(rows.length ? rows : [el('p', { class: 'none' }, 'Nothing to set. It takes what it shows from the elements inside it.')]));
    // A bar holds several tabs and the settings are for the first, so the stage says which one while somebody is at them.
    const mark = (on) => {
      const all = stage.querySelectorAll(part.tag);
      if (all.length > 1) all[0].toggleAttribute('data-set', on);
    };
    for (const [event, on] of [['pointerenter', true], ['focusin', true], ['pointerleave', false], ['focusout', false]]) whole.addEventListener(event, () => mark(on || whole.contains(document.activeElement)));
    return whole;
  };

  // A tip stands where its button was, so it goes when the button scrolls away.
  panel.addEventListener('scroll', () => panel.querySelector('.tip:popover-open')?.hidePopover(), { passive: true });

  const fill = () => {
    const there = parts.filter(({ tag }) => source.content.querySelector(tag));
    const wrap = there.map((part, i) => card(part, i === 0));
    const reset = el('button', { type: 'button', class: 'button reset' }, 'Reset');
    reset.addEventListener('click', () => {
      source.innerHTML = first;
      stage.replaceChildren(source.content.cloneNode(true));
      setSource(play, first);
      fill();
      cards.querySelector('.reset').focus();
    });
    cards.replaceChildren(el('h2', { class: 'hush' }, 'Settings of this component'), ...wrap, reset);
  };
  fill();
};
