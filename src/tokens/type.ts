import type { TokenGroup } from './types.ts';

export const font = {
  family: { value: "'Lato', 'Carlito', 'Helvetica Neue', Arial, sans-serif", use: 'Everything on a screen.', basis: 'measured', evidence: 'Best letter-shape match of ten typefaces, 0.83; the public docking simulator also loads Lato 300, 400 and 700' },
  light: { value: '300', use: 'The T− in front of a clock, and the biggest numbers.', basis: 'measured', evidence: 'discovery7, T− beside 01:24:51' },
  regular: { value: '400', use: 'Labels, numbers and titles.', basis: 'measured', evidence: 'discovery7, Coast to Trunk Jettison' },
  bold: { value: '700', use: 'What someone does or reads back: actions, states, steps.', basis: 'measured', evidence: 'discovery7, FAR FIELD POINTING' },
} satisfies TokenGroup;

/**
 * Seven sizes, solved from the width of 35 known strings on the flattened screens. They land on a scale
 * of whole eights, with one odd small size in the bar. In px on a 1920 by 1080 display.
 */
export const size = {
  fine: { value: '11', use: 'Labels in the bottom bar and on chips over the Forward View. Never body text.', basis: 'measured', evidence: 'CURRENT STATE 11.0, POINTING MODE 11.1, FRAME 10.7' },
  label: { value: '16', use: 'Capital labels over a value, key legends and chips.', basis: 'measured', evidence: 'INCLINATION 16.0, ACCELERATION 15.7, CAMERA 15.9' },
  body: { value: '20', use: 'Rows, notes and commands.', basis: 'measured', evidence: '30° sustained attitude error 19.9, FAR FIELD POINTING 20.6, the caution note 20.0' },
  heading: { value: '24', use: 'Panel titles, numbered steps and secondary readouts.', basis: 'measured', evidence: 'Crew Interrupt Conditions 24.0, 28° 15.00′ N 24.5' },
  title: { value: '32', use: 'The name of a phase or a procedure. One per column.', basis: 'measured', evidence: 'Coast to Trunk Jettison 31.7, 4.011 - Suit Leak Check 31.0' },
  readout: { value: '40', use: 'Telemetry, clocks and gauge values.', basis: 'measured', evidence: '01:24:51 41.5, 393.3 40.3, 0.00g 38.5' },
  display: { value: '72', use: 'One set of numbers a screen is about, such as audio levels.', basis: 'measured', evidence: 'The 100 under MAIN, 71.8' },
} satisfies TokenGroup;
