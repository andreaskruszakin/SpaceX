import type { TokenGroup } from './types.ts';

/** The footage is too short to time anything, so motion is ours, inside the limits the standard sets. */
export const motion = {
  press: { value: '80ms', use: 'A control answering a finger.', basis: 'standard', evidence: 'NASA-STD-3001 V2 Table 10.2-1, 0.1 s for a press' },
  change: { value: '180ms', use: 'A selection moving, a value changing color, a key coming back up.', basis: 'ours', evidence: 'No footage shows it' },
  glide: { value: '420ms', use: 'A needle, a bar or a ball on its way to a new value. Nine tenths of the way is done in 180 ms.', basis: 'ours', evidence: 'No footage shows it' },
  arrive: { value: '220ms', use: 'An alert coming into its list.', basis: 'ours', evidence: 'No footage shows it, and it stays inside the 0.5 s of Table 10.2-1' },
  enter: { value: '260ms', use: 'A dialog, a tray or a guard opening.', basis: 'standard', evidence: 'Table 10.2-1, 0.5 s for a popup, and this stays well inside it' },
  leave: { value: '140ms', use: 'Whatever closes. It is done with, so it goes quicker than it came.', basis: 'ours', evidence: 'No footage shows it' },
  ease: { value: 'cubic-bezier(0.22, 1, 0.36, 1)', use: 'Everything that moves.', basis: 'ours', evidence: 'No footage shows it' },
  'flash-slow': { value: '1250ms', use: 'A caution that nobody has seen yet. 0.8 Hz, lit 70% of the time.', basis: 'standard', evidence: 'NASA-STD-3001 V2 F.5.11' },
} satisfies TokenGroup;
