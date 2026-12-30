import type { TokenGroup } from './types.ts';

/**
 * Colors, as sRGB. The photographs disagree on hue because the panels are LCDs seen from an angle, so
 * relative steps come from the two frames taken head on (discovery6 and discovery7), corrected against the
 * bezel for black and the brightest text for white. docs/EVIDENCE.md has the method and the readings.
 *
 * `white` is the same role on a white ground, for a page read in daylight. No photograph shows one, so all of them are ours: each
 * keeps its place in the order of its group, and every color that words are set in reads at 4.5:1 or more on the grounds it stands
 * on. The dash, the keys and the handle are hardware and have none, because they are the same in both.
 */
export const color = {
  void: { value: '#020304', white: '#c6cacf', use: 'Ground behind a display, and the darkest end of the canvas.', basis: 'inferred', evidence: 'darker than the ground of a screen, as in ui1, the unlit corner of the vehicle screen' },
  canvas: { value: '#060a0e', white: '#ffffff', use: 'Ground of every screen.', basis: 'inferred', evidence: 'the docking film, beside the buttons: #07080f to #13111d, and #010003 round the map. The hue is the simulator\'s' },
  well: { value: '#0c1117', white: '#f8f9fa', use: 'Inside of a gauge, a HUD ring or a chip that sits on a field.', basis: 'inferred', evidence: 'the docking film, inside the two dials: #131219. The hue is the simulator\'s' },
  bar: { value: '#10161d', white: '#eff1f3', use: 'The bar along the bottom and the phase rail.', basis: 'inferred', evidence: 'discovery7 and discovery6, a step between the canvas and a panel. The hue is the simulator\'s' },
  surface: { value: '#151c23', white: '#ebedef', use: 'A panel of procedures, a tray of tabs, the inside of a button: anything that lifts off the canvas.', basis: 'inferred', evidence: 'the button in SpaceX\'s docking simulator. The buttons in the docking film read #14202d to #18212f' },
  field: { value: '#232b33', white: '#dfe2e6', use: 'The outer area of the Forward View, lighter than the ring it surrounds.', basis: 'inferred', evidence: 'discovery9, 10 and 1, one step above a panel. The color is the next gray of SpaceX\'s docking simulator after its buttons' },
  raised: { value: '#395071', white: '#d4d9df', use: 'The next state in the bar and a caution note. The lightest fill that still carries white text.', basis: 'inferred', evidence: 'the docking film, the HOLD button while it is pressed. discovery1 shows the caution note at the same lightness' },
  sky: { value: '#a1aab3', white: '#b0b9c1', use: 'The half of the attitude ball that is up. Nothing else.', basis: 'inferred', evidence: 'discovery9 through the modeled camera, where the light falls. The hue is the simulator\'s' },

  text: { value: '#ffffff', white: '#0c131a', use: 'Values, actions and the line someone acts on.', basis: 'measured', evidence: 'discovery7, clips to white in every frame' },
  'text-soft': { value: '#cad3dc', white: '#464e56', use: 'Labels, units, conditions: whatever names a value.', basis: 'inferred', evidence: 'the lightness of the row labels in discovery7 and of a label in the docking film, #c4d4ef. The hue is the simulator\'s' },
  'text-faint': { value: '#89929a', white: '#616a72', use: 'A choice that is off, a link that is down. Never the only copy of a fact.', basis: 'inferred', evidence: 'discovery9, the station link while it has no signal. The simulator\'s own label is #818991' },
  'text-invert': { value: '#151c23', white: '#ffffff', use: 'Text on a selected, white control.', basis: 'inferred', evidence: 'the ground of a button, the color round a picked light level in discovery7' },

  line: { value: '#98a1aa', white: '#717a82', use: 'Control outlines and leaders.', basis: 'inferred', evidence: 'the lightness of the outline of the menu button, 2 px, in discovery7 and discovery6. The hue is the simulator\'s' },
  'line-soft': { value: '#414950', white: '#cbd0d5', use: 'Hairlines, dividers between areas, scroll thumbs and unlit gauge tracks.', basis: 'inferred', evidence: 'the lightness of the strip, the rail and a check row in discovery7. The simulator\'s edges are #455253' },
  'line-strong': { value: '#d9dfe4', white: '#242b33', use: 'The frame round a screen, the HUD ring, the rule under a panel title.', basis: 'inferred', evidence: 'the lightness of the frame line in discovery7. The hue is the simulator\'s' },

  rate: { value: '#24d2fd', white: '#0a5fb8', use: 'Rates, progress, live links and advice: what is moving and is fine.', basis: 'inferred', evidence: 'the rates in SpaceX\'s docking simulator. In the docking film they read #3cebf7 to #4af0fb' },
  fill: { value: '#00a2ff', white: '#2f6bd8', use: 'The arc of a gauge and the bar of a level while all is fine.', basis: 'inferred', evidence: 'the docking film, the ring on a round button. The bars and arcs in ui1 are this blue with a camera\'s violet over it' },
  nominal: { value: '#2aff00', white: '#2a7410', use: 'Error inside its limit. Attitude errors and the target mark.', basis: 'inferred', evidence: 'an error inside its limit in SpaceX\'s docking simulator. In the docking film it reads #5effb5' },
  caution: { value: '#ffcb3d', white: '#7a5800', use: 'Off nominal, look soon. Also the worm on the ring when a rate climbs.', basis: 'inferred', evidence: 'discovery9, the arc beside YAW; NASA-STD-3001 V2 F.5.10 uses yellow for caution' },
  degraded: { value: '#ff9d2e', white: '#b34600', use: 'A subsystem that lost redundancy. Icons only, with a word beside them.', basis: 'inferred', evidence: 'jsc2022e068617, the Power and GNC icons' },
  warning: { value: '#ff4a55', white: '#c81e2c', use: 'Act now, and the outline of a command that stops something.', basis: 'inferred', evidence: 'discovery1, the outline of HALT SUIT LEAK CHECK; F.5.10 uses red for warning' },
  /** Red text needs a lighter red than a red line: 6:1 on the canvas, which F.5.10 asks of text. */
  'warning-text': { value: '#ff8a8f', white: '#b01220', use: 'Red words. The plain warning red is too dark to read at 16 px.', basis: 'standard', evidence: 'NASA-STD-3001 V2 F.5.10 f, contrast of 6:1 or more' },

  bezel: { value: '#2e3138', use: 'The dash that holds the screens and the keys.', basis: 'inferred', evidence: 'discovery7, the ledge under the screens' },
  'bezel-edge': { value: '#4b505a', use: 'The lit edge of the dash.', basis: 'inferred', evidence: 'jsc2022e068617, the ledge in daylight' },
  key: { value: '#0d0e11', use: 'A physical key and the tray it sits in.', basis: 'measured', evidence: 'jsc2022e068617, the EXECUTE key' },
  legend: { value: '#e9eedb', use: 'Backlit words on a physical key. Warmer than the screens on purpose.', basis: 'inferred', evidence: 'Dragon Downlink at 3:26, keys lit in a dark cabin' },
  guard: { value: '#c41f36', use: 'The red lip and outline of a guarded group.', basis: 'measured', evidence: 'jsc2022e068617, the lip under the emergency keys' },
} satisfies TokenGroup;
