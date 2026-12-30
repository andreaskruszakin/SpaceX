// The controls of a component page: every attribute of the element on the stage in one row each, and the code they make.
import { el, find, icon, set as put } from './dom.js';
import { setSource } from './play.js';
import { select } from './select.js';

const AGAIN = 'M4 10a6 6 0 1 1 1.9 4.4M4 16v-4h4';
/** Up to this many short words stand side by side. More of them become a list that opens. */
const FEW = 3;
/** How far a pointer goes for one step, when somebody drags the name of a number. */
const PULL = 6;

/** The browser escapes more than a person would: an empty attribute, a sign in a value, JSON in double quotes. */
const tidy = (html) =>
  html
    .replace(/="([^"]*)"/g, (_, value) => {
      if (!value) return '';
      const words = value.replaceAll('&lt;', '<').replaceAll('&gt;', '>');
      return words.includes('&quot;') && !words.includes("'") ? `='${words.replaceAll('&quot;', '"')}'` : `="${words}"`;
    })
    .trim();

export const configurator = (play) => {
  const parts = JSON.parse(play.dataset.config);
  const stage = play.querySelector('.stage');
  const panel = play.querySelector('.panel');
  const ground = panel.firstElementChild;
  const first = play.querySelector('.copy').dataset.copy;
  const source = document.createElement('template');
  source.innerHTML = first;
  let shown = 0;
  /** How each control on show takes a value it was not given by hand. */
  const takes = new Map();

  const table = (part) => {
    const both = () => [source.content.querySelector(part.tag), stage.querySelector(part.tag)];
    const [node] = both();
    const change = (act) => {
      both().forEach(act);
      setSource(play, tidy(source.innerHTML));
    };
    const set = (name, value) => change((item) => put(item, name, value));
    const now = ({ name }) => node.getAttribute(name) ?? undefined;
    const fallback = (attribute) => (attribute.default ?? '').replace(/^'|'$/g, '');

    const controls = {
      enum(attribute) {
        const usual = fallback(attribute);
        const { name, values } = attribute;
        const pick = (value) => set(name, value === usual ? undefined : value);
        if (usual && values.length <= FEW && values.join('').length <= 20) {
          const press = (value) => buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(values[i] === value)));
          const buttons = values.map((value) => el('button', { type: 'button', onclick: () => { pick(value); press(value); } }, value));
          press(now(attribute) ?? usual);
          takes.set(name, (value) => press(value ?? usual));
          return el('div', { class: 'pick', role: 'group', 'aria-label': name }, ...buttons);
        }
        const options = [...(usual ? [] : [['', 'none']]), ...values.map((value) => [value, value])];
        const list = select({ label: name, options, value: now(attribute) ?? usual, onpick: pick, picture: values.length > 12 ? (value) => value && el('spx-icon', { name: value }) : undefined });
        takes.set(name, (value) => list.set(value ?? usual));
        return list;
      },
      boolean({ name }) {
        const button = el('button', { type: 'button', role: 'switch', class: 'switch', 'aria-checked': String(node.hasAttribute(name)), 'aria-label': name });
        button.addEventListener('click', () => {
          const on = button.getAttribute('aria-checked') !== 'true';
          button.setAttribute('aria-checked', String(on));
          set(name, on);
        });
        takes.set(name, (value) => button.setAttribute('aria-checked', String((value ?? false) !== false)));
        return button;
      },
      number(attribute, label) {
        const { name } = attribute;
        const usual = fallback(attribute);
        const input = el('input', { class: 'entry', type: 'text', inputmode: 'decimal', value: now(attribute) ?? '', placeholder: usual || 'none', 'aria-label': name });
        const wrong = el('p', { class: 'wrong-value', role: 'status' });
        const isNumber = () => input.value.trim() === '' || Number.isFinite(Number(input.value));
        /** Says it once nothing typed after this could make it a number, or when the field is left with half of one. */
        const judge = (done) => {
          const bad = !isNumber() && (done || !/^\s*-?\d*\.?\d*$/.test(input.value));
          input.setAttribute('aria-invalid', String(bad));
          wrong.textContent = bad ? 'Not a number, so nothing changed.' : '';
        };
        takes.set(name, (value) => (input.value = value ?? ''));
        // Something that isn't a number goes back to the last one that was.
        const from = () => Number([input.value, now(attribute), usual].find((value) => value?.trim() && Number.isFinite(Number(value))) ?? 0);
        const write = (value) => {
          input.value = String(Number(value.toFixed(6)));
          set(name, input.value);
          judge();
        };
        const fine = (value) => (Number.isInteger(value) ? 1 : 10 ** -(String(value).split('.')[1]?.length ?? 1));
        const step = (by) => write(from() + by * fine(from()));
        input.addEventListener('input', () => {
          if (isNumber()) set(name, input.value.trim());
          judge();
        });
        input.addEventListener('change', () => judge(true));
        input.addEventListener('keydown', (event) => {
          const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];
          if (!by) return;
          event.preventDefault();
          step(event.shiftKey ? by * 10 : by);
        });
        // Dragging the name turns the value, as in the tools designers use.
        label.classList.add('pull');
        label.addEventListener('pointerdown', (event) => {
          if (event.button) return;
          event.preventDefault();
          const start = { x: event.clientX, value: from(), step: fine(from()) };
          label.setPointerCapture(event.pointerId);
          const drag = ({ clientX }) => write(start.value + Math.round((clientX - start.x) / PULL) * start.step);
          label.addEventListener('pointermove', drag);
          for (const end of ['pointerup', 'pointercancel']) label.addEventListener(end, () => label.removeEventListener('pointermove', drag), { once: true });
        });
        return el('div', { class: 'stepper' }, el('button', { type: 'button', 'aria-label': `Less ${name}`, onclick: () => step(-1) }, '−'), input, el('button', { type: 'button', 'aria-label': `More ${name}`, onclick: () => step(1) }, '+'), wrong);
      },
      string(attribute) {
        const input = el('input', { class: 'entry', type: 'text', value: now(attribute) ?? '', placeholder: fallback(attribute) || 'none', 'aria-label': attribute.name, oninput: ({ target }) => set(attribute.name, target.value) });
        takes.set(attribute.name, (value) => (input.value = value ?? ''));
        return input;
      },
    };
    const row = (attribute) => {
      const label = el('span', { class: 'label' }, attribute.name);
      const says = attribute.description.replaceAll('`', '').replaceAll('\n- ', ' ');
      const control = controls[attribute.type](attribute, label);
      for (const item of [control, ...control.querySelectorAll('button, input')]) if (item.matches('button, input')) item.setAttribute('aria-description', says);
      const line = el('div', { class: `row ${attribute.type}`, 'data-name': attribute.name }, label, control);
      line.says = says;
      return line;
    };

    // The words inside an element, when it holds words and nothing else.
    const holds = node.childNodes.length === 1 && node.firstChild.nodeType === Node.TEXT_NODE ? node.firstChild.data.trim() : '';
    // Yes and no come last, so the fields above them line up.
    const rows = [...part.attributes.filter(({ type }) => type !== 'boolean'), ...part.attributes.filter(({ type }) => type === 'boolean')].map(row);
    if (holds) rows.unshift(Object.assign(el('div', { class: 'row string', 'data-name': 'Words' }, el('span', { class: 'label' }, 'Words'), el('input', { class: 'entry', type: 'text', value: holds, 'aria-label': 'Words', oninput: ({ target }) => change((item) => (item.textContent = target.value)) })), { says: 'What the element says, between its tags.' }));
    return rows.length ? rows : [el('p', { class: 'none' }, 'Nothing to set. It takes what it shows from the elements inside it.')];
  };

  /** Says what the row under the pointer does, or the one with the focus. Its name is in front, and the row is marked. */
  const hint = el('p', { class: 'hint', 'aria-hidden': 'true' });
  const rows = el('div', { class: 'rows' });
  const tell = (line) => {
    rows.querySelector('[data-now]')?.removeAttribute('data-now');
    line.toggleAttribute('data-now', Boolean(line.says));
    hint.dataset.name = line.dataset.name ?? '';
    hint.textContent = line.says ?? '';
  };
  const say = ({ target }) => {
    const line = target.closest?.('.row');
    if (line?.says) tell(line);
  };
  rows.addEventListener('pointerover', say);
  rows.addEventListener('focusin', say);

  const there = () => parts.filter(({ tag }) => source.content.querySelector(tag));
  const fill = () => {
    const tags = there();
    const part = tags[Math.min(shown, tags.length - 1)];
    const again = el('button', { type: 'button', class: 'again', 'aria-label': 'Reset' }, icon(AGAIN));
    again.addEventListener('click', () => {
      source.innerHTML = first;
      stage.replaceChildren(source.content.cloneNode(true));
      setSource(play, first);
      fill();
      panel.querySelector('.again').focus();
    });
    const names = tags.map(({ tag }, i) => (tags.length > 1 ? el('button', { type: 'button', 'aria-pressed': String(tag === part.tag), onclick: () => { shown = i; fill(); panel.querySelectorAll('.names button')[i].focus(); } }, tag) : el('b', {}, tag)));
    takes.clear();
    rows.replaceChildren(...table(part));
    rows.scrollTop = 0;
    tell(rows.firstElementChild);
    panel.replaceChildren(el('div', { class: 'panel-top' }, el('div', { class: 'names' }, ...names), again), rows, hint, ground);
    // A bar holds several tabs and the controls are for the first, so the stage says which one while somebody is at them.
    mark(panel.matches(':hover, :focus-within'));
  };
  const mark = (on) => {
    const { tag } = there()[Math.min(shown, there().length - 1)];
    stage.querySelectorAll('[data-set]').forEach((item) => item.removeAttribute('data-set'));
    const all = stage.querySelectorAll(tag);
    if (on && all.length > 1) all[0].setAttribute('data-set', '');
  };
  for (const [event, on] of [['pointerenter', true], ['focusin', true], ['pointerleave', false], ['focusout', false]]) panel.addEventListener(event, () => mark(on || panel.contains(document.activeElement)));
  // What the element does by itself, the controls and the code say too.
  play.addEventListener('plays', ({ detail: { on, name, value } }) => {
    const node = find(source.content, on);
    put(node, name, value);
    setSource(play, tidy(source.innerHTML));
    const tags = there();
    if (node === source.content.querySelector(tags[Math.min(shown, tags.length - 1)].tag)) takes.get(name)?.(value);
  });
  fill();
};
