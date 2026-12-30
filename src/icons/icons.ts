/**
 * Our own drawings on a 32 px grid, 2 px strokes, in the manner of the glyphs on the displays. No path here was
 * traced from a SpaceX file. `s` strokes and `f` fills with the current text color.
 */
const s = (d: string, w = 2) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>`;
const f = (d: string) => `<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`;
const o = (x: number, y: number, r: number, w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const dot = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
const dashed = (r: number, dash: string, w = 2, offset = 0) =>
  `<circle cx="16" cy="16" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-dasharray="${dash}" stroke-dashoffset="${offset}"/>`;

const gear = (() => {
  const n = 8;
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = ((i - 0.5) * Math.PI) / n;
    const b = ((i + 0.5) * Math.PI) / n;
    const r = i % 2 ? 9.6 : 12.4;
    const p = (t: number) => `${(16 + r * Math.sin(t)).toFixed(2)} ${(16 - r * Math.cos(t)).toFixed(2)}`;
    d += `${i ? 'L' : 'M'}${p(a + 0.07)}L${p(b - 0.07)}`;
  }
  return `${d}Z`;
})();

const display = s('M29 17V11.6Q29 8.4 25.8 8.4H6.2Q3 8.4 3 11.6V20.4Q3 23.6 6.2 23.6H19.6', 2.2) + dot(25.6, 22.6, 3.6);

export const icons = {
  // The five places in the bar
  orbit: dot(16, 16, 6.4) + s('M10.4 6.2A11.3 11.3 0 0 1 25.8 21.6', 2.2) + s('M21.6 25.8A11.3 11.3 0 0 1 6.2 10.4', 2.2) + dot(8, 8, 2.5) + dot(24, 24, 2.5),
  attitude: o(16, 16, 11.4) + s('M16 8.4V13.6M16 18.4V23.6M8.4 16H13.6M18.4 16H23.6'),
  vehicle: f('M16 3.4C21.4 7.6 25.4 16.4 25.8 27.4H6.2C6.6 16.4 10.6 7.6 16 3.4ZM16 8.6A4.8 7.6 0 1 0 16 23.8A4.8 7.6 0 1 0 16 8.6Z') + f('M16 12.6C17.7 15 18.3 16.6 18.3 18A2.3 2.3 0 0 1 13.7 18C13.7 16.6 14.3 15 16 12.6Z'),
  procedures: f('M4 6.6H12.6L15 9.4H28V26H4ZM16 12.4A5.4 5.4 0 1 0 16 23.2A5.4 5.4 0 1 0 16 12.4Z') + s('M13.6 17.9L15.4 19.7L18.6 16.1', 1.8),
  settings: `<path d="${gear}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>` + f('M16 10.8C18.4 13.8 19.6 15.7 19.6 17.4A3.6 3.6 0 0 1 12.4 17.4C12.4 15.7 13.6 13.8 16 10.8Z'),

  // Controls
  menu: f('M4 6.6H28V10.8H4ZM4 13.9H28V18.1H4ZM4 21.2H28V25.4H4Z'),
  back: f('M7.4 16L15.2 7.6V14.8H24.6V17.2H15.2V24.4Z'),
  forward: f('M24.6 16L16.8 7.6V14.8H7.4V17.2H16.8V24.4Z'),
  up: f('M16 11.6L21 18.6H11Z'),
  down: f('M16 20.4L11 13.4H21Z'),
  left: f('M11.6 16L18.6 11V21Z'),
  right: f('M20.4 16L13.4 21V11Z'),
  /** Four arrowheads that point at the middle. */
  center: f('M15 15H7.6L10 12.6L6.4 9L9 6.4L12.6 10L15 7.6ZM17 15V7.6L19.4 10L23 6.4L25.6 9L22 12.6L24.4 15ZM15 17V24.4L12.6 22L9 25.6L6.4 23L10 19.4L7.6 17ZM17 17H24.4L22 19.4L25.6 23L23 25.6L19.4 22L17 24.4Z'),
  minus: f('M8 14.6H24V17.4H8Z'),
  plus: f('M14.6 8H17.4V14.6H24V17.4H17.4V24H14.6V17.4H8V14.6H14.6Z'),
  // Over the top and down on that side, the way the craft leans.
  'roll-left': s('M25.36 16.35A9.5 9.5 0 0 0 7.07 14.75', 2.6) + f('M2.4 13.05L11.8 16.45L4.35 22.3Z'),
  'roll-right': s('M6.64 16.35A9.5 9.5 0 0 1 24.93 14.75', 2.6) + f('M29.6 13.05L20.2 16.45L27.65 22.3Z'),
  command: [10.4, 21.6].flatMap((y) => [10.4, 21.6].map((x) => f(`M${x - 3.4} ${y - 3.4}H${x + 3.4}V${y + 3.4}H${x - 3.4}Z`))).join('') + dot(16, 16, 1.4),
  /** A motor that stands still. */
  rest: s('M16 5.4L26.6 16L16 26.6L5.4 16Z', 2.4) + dot(16, 16, 2.4),
  /** A command the craft is carrying out. */
  busy: f('M16 4.4A11.6 11.6 0 1 0 16 27.6A11.6 11.6 0 1 0 16 4.4ZM16 11.8A4.2 4.2 0 1 1 16 20.2A4.2 4.2 0 1 1 16 11.8Z'),
  check: s('M7.6 16.8L13.2 22.4L24.4 10.4', 3),
  close: s('M8.6 8.6L23.4 23.4M23.4 8.6L8.6 23.4', 2.6),
  transmit: f('M14.6 15.4H17.4V29H14.6Z') + dot(16, 14, 2.8) + s('M10.7 19A7.4 7.4 0 0 1 10.7 9M21.3 9A7.4 7.4 0 0 1 21.3 19', 2.4) + s('M7 22A12 12 0 0 1 7 6M25 6A12 12 0 0 1 25 22', 2.4),
  audio: f('M2.4 11.6H8L16.4 3.8V28.2L8 20.4H2.4Z') + s('M20 10.6A6.6 6.6 0 0 1 20 21.4M23.6 6.2A12.4 12.4 0 0 1 23.6 25.8', 2.6),
  // The capsule from the side, a person's head and harness cut out of it.
  cabin: f('M16 2.4C22.4 2.4 26 12 27.8 23.4Q28.6 29.6 23.6 29.6H8.4Q3.4 29.6 4.2 23.4C6 12 9.6 2.4 16 2.4ZM16 9.8A6 6 0 0 0 10 15.8Q10 18.6 12.4 20.8L16 26 19.6 20.8Q22 18.6 22 15.8A6 6 0 0 0 16 9.8Z') + dot(16, 15.8, 3.6),
  video: f('M4 9H20V23H4ZM21.6 14.2L28 10V22L21.6 17.8Z'),
  'read-only': o(16, 16, 12.6) + f('M16 7.6C19.4 11.9 21.3 14.6 21.3 17.1A5.3 5.3 0 0 1 10.7 17.1C10.7 14.6 12.6 11.9 16 7.6Z'),
  exit: s('M13 6H6V26H13') + s('M12.4 16H25') + s('M19.6 10.2L25.4 16L19.6 21.8'),

  // Where a phase, a step or a check stands
  running: s('M20.8 7.8A8.3 8.3 0 1 0 24.4 12', 3.4),
  /** Under way, or open: a phase on the rail, a section of a procedure, the heading of a panel. */
  active: s('M18.5 5.2A11.1 11.1 0 0 1 25.4 21.9M21.9 25.4A11.1 11.1 0 1 1 13.5 5.2', 3) + dot(16, 16, 2.7),
  waiting: o(16, 16, 10, 2.4) + s('M16 9.6V16L20.4 18.6', 2.4),
  manual: o(16, 16, 10, 2.4) + s('M10.4 21.6C12.6 19 13 14.4 16.4 14.2C19.8 14 19.8 17.6 17.4 17.8C14.4 18 15 12.6 21.4 10.4', 2.2),
  done: f('M16 5A11 11 0 1 0 16 27A11 11 0 1 0 16 5ZM10.2 16.6L12.1 14.7L14.7 17.3L20 11.6L22 13.5L14.8 21.2Z'),
  pending: o(16, 16, 9, 3.2),
  met: dot(16, 16, 10.4),
  interrupt: dashed(12, '20.1 5', 2.6, -2) + s('M16 9.8L21.4 19.4H10.6Z', 2.2) + dot(16, 16.4, 1.3),
  emergency: dashed(12, '20.1 5', 2.6, -2) + s('M12.6 21.6L19.4 10.4M16.6 21.6L21 14.4', 2.4),

  // The bar's links
  link: o(16, 16, 12, 2.2) + o(16, 16, 7.4, 2) + f('M16 12.4L18.4 16L16 19.6L13.6 16Z'),
  downlink: f('M14.4 6H17.6V17.2H21.6L16 26L10.4 17.2H14.4Z'),

  // Subsystems
  overview: f('M16 3C20 6.4 22.6 11.4 23 17H9C9.4 11.4 12 6.4 16 3ZM9 18.8H23L22 29H10Z'),
  air: dot(16, 7.4, 3.8) + f('M8 13H24V18.4H20.6V28H11.4V18.4H8Z'),
  comm: f('M5 5H13V13L9.6 16.4H5ZM27 27H19V19L22.4 15.6H27Z') + s('M12 12L20 20', 2.6),
  prop: s('M8.6 5.2L13 6.4A10.4 10.4 0 1 1 7 11Z', 2.4) + f('M16 10.6C18.6 13.8 20 16 20 18A4 4 0 0 1 12 18C12 16 13.4 13.8 16 10.6Z'),
  mech: dashed(11, '5.6 3.04', 3.2) + dot(16, 16, 4),
  power: f('M13 3H19V6.4L22 9.4V29H10V9.4L13 6.4ZM17.4 11.6L12.8 19.4H15.6L14.6 25L19.2 17.2H16.4Z'),
  avionics: f('M9 9H23V23H9ZM12.4 12.4V19.6H19.6V12.4Z') + s('M11 9V4.6M14.4 9V4.6M17.6 9V4.6M21 9V4.6M11 27.4V23M14.4 27.4V23M17.6 27.4V23M21 27.4V23M4.6 11H9M4.6 14.4H9M4.6 17.6H9M4.6 21H9M23 11H27.4M23 14.4H27.4M23 17.6H27.4M23 21H27.4', 1.6),
  gnc: o(16, 16, 8.4, 2.8) + f('M16 2.6L18 7H14ZM16 29.4L14 25H18ZM2.6 16L7 14V18ZM29.4 16L25 18V14Z'),
  thermal: `<path d="${gear}M14 9.6V16.8A4 4 0 1 0 18 16.8V9.6A2 2 0 0 0 14 9.6Z" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,

  // The keys under the screens
  'power-key': s('M10.6 9.4A9 9 0 1 0 21.4 9.4', 2.6) + s('M16 5.4V15.4', 2.6),
  reset: s('M9.4 9.6A9 9 0 1 1 7 16', 2.6) + f('M4.6 4.6L12.8 6.2L7.4 12.4Z') + dot(16, 16, 2.6),
  cancel: o(16, 16, 10.4, 2.6) + s('M12 20L20 12', 2.6),
  execute: o(16, 16, 10.4, 2.6) + f('M16 12.6L19.4 16L16 19.4L12.6 16Z'),
  'fire-pyro': o(16, 16, 8, 2.4) + dot(16, 16, 2.4) + s('M16 3.6V8M16 24V28.4M3.6 16H8M24 16H28.4', 2.4),
  screen: s('M5 8H27V24H5Z', 2.4) + s('M12 24V8', 2),
  // A display with its number in it, and the dot that says the key switches it.
  'display-1': display + s('M9.2 13.6L11.4 12V20', 2),
  'display-2': display + s('M8.4 13.4Q8.8 12 10.6 12T12.8 14Q12.8 15.2 11.6 16.4L8.4 20H13', 2),
  'display-3': display + s('M8.4 12H12.8L10.4 15Q13 15.2 13 17.5T10.4 20Q8.8 20 8.2 18.7', 2),
} as const;

export type IconName = keyof typeof icons;
export const ICON_NAMES = Object.keys(icons) as IconName[];
