import type { TokenGroup } from './types.ts';

/** Distances are named for what they separate. In px on a 1920 by 1080 display. */
export const space = {
  hair: { value: '4', use: 'A label and the value under it.', basis: 'measured', evidence: 'discovery7, ALTITUDE over 393.3km' },
  tight: { value: '8', use: 'Two buttons that belong together; an icon and its word.', basis: 'measured', evidence: 'discovery7, between a panel icon and its title' },
  row: { value: '16', use: 'Rows in a panel.', basis: 'measured', evidence: 'discovery7, rows 40 px apart at 20 px type' },
  inset: { value: '32', use: "From a panel's edge to its text.", basis: 'measured', evidence: 'discovery7, 144 to 176' },
  group: { value: '40', use: 'Between one step and the next.', basis: 'inferred', evidence: 'discovery7, steps 1 and 2' },
  panel: { value: '16', use: 'Between two panels.', basis: 'measured', evidence: 'discovery7, 439 to 455' },
} satisfies TokenGroup;

export const line = {
  hair: { value: '1', use: 'Dividers inside a panel.', basis: 'measured', evidence: 'discovery7, the rows around ENTRY ENABLED' },
  control: { value: '2', use: 'Outlines of controls and the rule under a panel title.', basis: 'measured', evidence: 'discovery7, the back button' },
  frame: { value: '3', use: 'The frame round a screen and the HUD ring.', basis: 'measured', evidence: 'discovery9, the ring' },
  active: { value: '6', use: 'The bar under the place you are.', basis: 'measured', evidence: 'discovery7, under the orbit icon' },
} satisfies TokenGroup;

export const shape = {
  chamfer: { value: '28', use: "The 45° cut in a frame's lower corners.", basis: 'measured', evidence: 'discovery6 and discovery7, both lower corners' },
  control: { value: '3', use: 'Corner of a control.', basis: 'measured', evidence: 'discovery1, INITIATE SUIT LEAK CHECK' },
  well: { value: '40', use: "Corner of the Forward View's field.", basis: 'measured', evidence: 'discovery9, 1 and 10, four corners of the field' },
  /** 1920 by 1080 at the size the photographs suggest makes this about 13 mm, past the 9.5 mm minimum. */
  target: { value: '64', use: 'Smallest thing a gloved finger is asked to press.', basis: 'measured', evidence: 'discovery7, buttons 60 to 72 px; SpaceX says a minimum exists and gives no number' },
  bar: { value: '72', use: 'Height of the bar along the bottom.', basis: 'measured', evidence: 'the same in six frames, 1008 to 1080' },
  top: { value: '100', use: 'Height of the telemetry strip, inside the frame.', basis: 'measured', evidence: 'discovery4, 6 and 7, 10 to 110' },
  rail: { value: '114', use: 'Width of the folded phase rail, inside the frame.', basis: 'measured', evidence: 'discovery4, 6 and 7, 10 to 124' },
} satisfies TokenGroup;
