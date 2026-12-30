// The propulsion screen: the pipes and valves of `plumbing.js`, drawn. Whatever somebody presses is read out on the right, and what can
// be commanded takes its command there.
import { fixed } from '../../dist/flight/index.js';
import { lister } from './dom.js';
import { HIGH, LOW, pipes, plumbing, SIDES } from './plumbing.js';
import { parse } from './time.js';

const IN = { ox: 'Nitrogen tetroxide', fuel: 'Monomethylhydrazine' };
/** A pressure as a row of the panel has it, the number and its unit apart, and as a sentence has it. */
const psi = (value) => [String(Math.round(value)), 'psia'];
const psia = (value) => psi(value).join(' ');

/** The propulsion of one screen. `lead` hands back the display that flies the craft, for a screen that stands beside one. */
export const propulsion = (display, lead) => {
  const find = (selector) => display.querySelector(selector);
  const [now, begun] = [...display.querySelectorAll('[slot=clock]')].map((line) => parse(line.textContent));
  const liftoff = now - begun;
  const { now: craft, step, go, send, valve, going, at, seconds } = plumbing();
  const drawing = find('spx-schematic');
  const fittings = [...drawing.querySelectorAll('spx-fitting[value]')];
  const tanks = [...drawing.querySelectorAll('spx-tank')];
  const [title, button] = [find('.part h2'), find('.part spx-button')];
  const facts = [...display.querySelectorAll('.part spx-readout')];
  const list = lister(find('.look'));
  /** A thruster fires for a tenth of a second. The drawing goes on saying so for long enough to be seen. */
  let fired = -1;

  /** How a part stands, in the words of `spx-fitting`. */
  const stands = (fitting) => {
    const [side, ...rest] = fitting.value.split('-');
    const one = craft[side];
    const part = rest.join('-');
    if (part === 'check') return one.stuck ? 'wrong' : one.flow > 0 ? 'open' : 'closed';
    if (part === 'escape-check') return craft.escaping ? 'open' : 'closed';
    if (/^purge-\d-check$/.test(part)) return one.purges[part[6]].passing ? 'open' : 'closed';
    if (part === 'regulator') return one.flow > 0 || one.pulse ? 'open' : 'closed';
    return valve(fitting.value) ?? 'closed';
  };

  /** What the panel says about a part, row by row, and what can be sent to it. It has eight rows, or seven and a command. */
  const reads = (part) => {
    const [side, ...rest] = part.value.split('-');
    const one = craft[side];
    const where = rest.join('-');
    if (part.localName === 'spx-tank') {
      const tank = one.tanks[where];
      const said = (end) => ({ open: 'Open', closed: 'Closed', moving: 'Moving' })[valve(`${side}-${where}-${end}`)];
      return { rows: [['Level', fixed(tank.level, 1), '%'], ['Pressure', ...psi(tank.pressure)], ['Safe', `${LOW} to ${HIGH}`, 'psia'], ['Temp', fixed(one.warm, 1), '°F'], ['Holds', IN[side]], ['Inlet valve', said('in')], ['Outlet valve', said('out')]] };
    }
    if (part.locked) return { rows: [['State', 'Closed, locked'], ['Keeps apart', part.value === 'helium-cross' ? 'Ox and fuel helium' : 'Ox and fuel feed']] };
    const flow = ['Flow', fixed(where.startsWith('escape') || where === 'filter' ? (craft.escaping ? 900 : 0) : one.flow * 1.4, 1), 'g/s'];
    const warm = ['Temp', fixed(one.warm, 1), '°F'];
    const heading = { open: 'Open', closed: 'Closed', moving: going(part.value) === 'open' ? 'Opening' : 'Closing' };
    if (where === 'regulator')
      return { rows: [['State', one.pulse ? 'Letting a pulse by' : one.flow > 0 ? 'Regulating' : 'Holding'], ['Before it', ...psi(one.helium)], ['Behind it', ...psi(one.behind)], ['Holds', '242 to 248', 'psia'], flow, warm, ['Backup', 'Ready']], order: 'Send a pulse', busy: one.pulse > 0 };
    if (where === 'filter') return { rows: [['State', craft.escaping ? 'Flowing' : 'Still'], ['Before it', ...psi(one.helium)], ['Behind it', ...psi(one.helium - (craft.escaping ? 40 : 0))], flow, warm, ['Leads to', 'Escape system']] };
    if (where === 'check') return { rows: [['State', one.stuck ? 'Stuck shut' : one.flow > 0 ? 'Passing' : 'Shut'], ['Before it', ...psi(one.behind)], ['Behind it', ...psi(one.feed)], flow, warm, ['Moved by', 'The pressure alone']] };
    if (where === 'escape-check') return { rows: [['State', craft.escaping ? 'Passing' : 'Shut'], ['Before it', ...psi(one.helium)], ['Behind it', ...psi(one.helium - (craft.escaping ? 100 : 0))], flow, warm, ['Moved by', 'The pressure alone']] };
    const [, tank, end] = where.match(/^(\d)-(in|out)$/) ?? [];
    const [, purge, last] = where.match(/^purge-(\d)-(in|out|check)$/) ?? [];
    const purged = one.purges[purge];
    const [before, behind] = tank
      ? end === 'in' ? [one.feed, one.tanks[tank].pressure] : [one.tanks[tank].pressure, one.lines]
      : purge
        ? last === 'in' ? [one.feed, purged.held] : last === 'out' ? [purged.held, one.lines] : [valve(`${side}-purge-${purge}-in`) === 'open' ? one.feed : purged.held, purged.held]
        : where === 'supply' ? [one.stuck ? one.feed : one.behind, one.feed] : [one.helium - (craft.escaping ? 100 : 0), valve(part.value) === 'open' ? one.helium - (craft.escaping ? 140 : 0) : 0];
    const pressures = [['Before it', ...psi(before)], ['Behind it', ...psi(behind)]];
    if (last === 'check') return { rows: [['State', purged.passing ? 'Passing' : 'Shut'], ...pressures, ['Moved by', 'The pressure alone']] };
    const is = valve(part.value);
    const through = tank
      ? end === 'out' ? ['Flow', fixed(one.tanks[tank].out * (side === 'ox' ? 0.11 : 0.07), 2), 'kg/s'] : ['Flow', fixed(one.tanks[tank].filling ? 1.4 * (one.leaking === Number(tank) ? 8 : 1) : 0, 1), 'g/s']
      : purge ? ['Flow', fixed(purged.passing ? 4.2 : 0, 1), 'g/s'] : flow;
    return { rows: [['State', heading[is]], ...pressures, through, ['Switches', is === 'moving' ? 'Between' : 'Agree']], order: (going(part.value) ?? (is === 'open' ? 'closed' : 'open')) === 'open' ? 'Open valve' : 'Close valve', busy: is === 'moving' };
  };

  const cautions = () =>
    Object.entries(SIDES).flatMap(([side, name]) => {
      const { stuck, feed, lines, tanks: held } = craft[side];
      const shut = (i) => ['in', 'out'].every((end) => valve(`${side}-${i}-${end}`) === 'closed');
      return [
        ...(stuck ? [[`${name} check valve`, 'Stuck', true]] : []),
        ...(feed < LOW ? [[`${name} feed`, `Low, ${psia(feed)}`, true]] : []),
        ...(lines < LOW ? [[`${name} to thrusters`, `Low, ${psia(lines)}`, true]] : []),
        ...(craft[side].leaking ? [[`${name} tank ${craft[side].leaking}`, shut(craft[side].leaking) ? 'Leaked, shut off' : 'Leaking', true]] : []),
        ...Object.entries(held).filter(([i, { pressure }]) => pressure < LOW && feed >= LOW && craft[side].leaking !== Number(i)).map(([i, { pressure }]) => [`${name} tank ${i}`, `Low, ${psia(pressure)}`, true]),
      ];
    });

  let part;
  const show = () => {
    for (const fitting of fittings) if (!fitting.locked && !fitting.value.endsWith('filter')) fitting.state = stands(fitting);
    for (const tank of tanks) {
      const [side, i] = tank.value.split('-');
      const { level, pressure } = craft[side].tanks[i];
      Object.assign(tank, { level: Math.round(level * 10) / 10, status: pressure < LOW ? 'caution' : 'neutral' });
    }
    for (const side of Object.keys(SIDES)) {
      for (const [name, how] of Object.entries(pipes(craft, side))) Object.assign(find(`[data-pipe="${side}-${name}"]`), how);
      find(`.${side}-pressure`).value = String(Math.round(craft[side].helium));
      find(`.${side}-heat`).value = fixed(craft[side].warm, 1);
      find(`.${side}-feed`).textContent = `Feed ${psia(craft[side].feed)}`;
    }

    const next = [...fittings, ...tanks].find(({ value }) => value === drawing.value);
    if (next) {
      const { rows, order, busy } = reads(next);
      if (title.textContent !== next.label) title.textContent = next.label;
      facts.forEach((fact, i) => {
        const [label, value, unit = ''] = rows[i] ?? [];
        fact.hidden = !label;
        if (label) Object.assign(fact, { label, value, unit });
      });
      button.hidden = !order;
      // A command that waits for Execute is about the part it was armed on.
      if (next !== part) button.armed = false;
      if (order && !button.armed && button.textContent !== order) button.textContent = order;
      button.running = Boolean(busy);
      part = next;
    }

    const wrong = cautions();
    list(wrong.length ? wrong : [['Oxidizer line heater is off', '', true]]);
    const dock = find('spx-dock-item[value=prop]');
    if (dock) dock.status = wrong.length ? 'caution' : 'neutral';
    if (!lead?.()) find('[slot=state]').value = craft.doing;
  };

  display.addEventListener('update', ({ target }) => {
    if (target !== drawing) return;
    // Pressing a part asks what it says, so the panel comes back when it was put away.
    find('.view').value = 'details';
    queueMicrotask(show);
  });
  display.addEventListener('execute', ({ target }) => target === button && (send(drawing.value), show()));

  return {
    step(dt) {
      const other = lead?.();
      if (!other) return step(dt);
      if (other.querySelector('spx-thrusters')?.firing) fired = at() + 0.8;
      step(dt, { doing: other.querySelector('[slot=state]')?.value ?? craft.doing, firing: at() < fired });
    },
    show,
    go,
    seconds: () => (lead?.() ? undefined : liftoff + (craft.since ?? begun) + Math.floor(seconds())),
  };
};
