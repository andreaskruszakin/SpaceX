import type { TokenGroup } from './types.ts';

/**
 * Colors, as sRGB. The photographs disagree on hue because the panels are LCDs seen from an angle, so
 * relative steps come from the two frames taken head on (discovery6 and discovery7), corrected against the
 * bezel for black and the brightest text for white. docs/EVIDENCE.md has the method and the readings.
 */
export const color = {
  void: { value: '#040714', use: 'Ground behind a display, and the darkest end of the canvas.', basis: 'inferred', evidence: 'ui1, the unlit corner of the vehicle screen' },
  canvas: { value: '#0a1029', use: 'Ground of every screen.', basis: 'inferred', evidence: 'discovery7, the space around the globe: #0f162c before glare is taken out' },
  well: { value: '#0c1330', use: 'Inside of a gauge, a HUD ring or a chip that sits on a field.', basis: 'inferred', evidence: 'discovery9, inside the acceleration gauge' },
  bar: { value: '#141d40', use: 'The bar along the bottom and the phase rail.', basis: 'inferred', evidence: 'discovery7 and discovery6 through the modeled camera: (16 to 18, 25 to 27, 60 to 65)' },
  surface: { value: '#1b284d', use: 'A panel of procedures, a tray of tabs, the inside of a button: anything that lifts off the canvas.', basis: 'inferred', evidence: 'discovery7 and discovery6 through the modeled camera: (25 to 29, 38 to 41, 74 to 79)' },
  field: { value: '#2a375e', use: 'The outer area of the Forward View, lighter than the ring it surrounds.', basis: 'inferred', evidence: 'discovery9, 10 and 1 through the modeled camera, outside the ring: (42 to 53, 55 to 66, 94 to 102)' },
  raised: { value: '#334c7d', use: 'The next state in the bar and a caution note. The lightest fill that still carries white text.', basis: 'inferred', evidence: 'discovery1, the caution note at three places, with the canvas and the inside of the button beside it as the scale: (44 to 53, 71 to 79, 117 to 129); discovery15, the next state' },
  sky: { value: '#9caabf', use: 'The half of the attitude ball that is up. Nothing else.', basis: 'inferred', evidence: 'discovery9 through the modeled camera: (156, 170, 184) where the light falls' },

  text: { value: '#ffffff', use: 'Values, actions and the line someone acts on.', basis: 'measured', evidence: 'discovery7, clips to white in every frame' },
  'text-soft': { value: '#ccd6f7', use: 'Labels, units, conditions: whatever names a value.', basis: 'inferred', evidence: 'discovery7 through the modeled camera, the row labels beside white values' },
  'text-faint': { value: '#8391be', use: 'A choice that is off, a link that is down. Never the only copy of a fact.', basis: 'inferred', evidence: 'discovery9, the station link while it has no signal' },
  'text-invert': { value: '#141d44', use: 'Text on a selected, white control.', basis: 'inferred', evidence: 'discovery7, the picked light level on the cabin screen' },

  line: { value: '#969ec0', use: 'Control outlines and leaders.', basis: 'inferred', evidence: 'discovery7 and discovery6 through the modeled camera, the outline of the menu button: 2 px at (150, 158, 192)' },
  'line-soft': { value: '#3f4a6e', use: 'Hairlines, dividers between areas, scroll thumbs and unlit gauge tracks.', basis: 'inferred', evidence: 'discovery7 through the modeled camera: the strip (72, 79, 114), the rail (59, 67, 98), a check row (60, 72, 109)' },
  'line-strong': { value: '#d3dcf6', use: 'The frame round a screen, the HUD ring, the rule under a panel title.', basis: 'measured', evidence: 'discovery7, the frame line' },

  rate: { value: '#8cd4ff', use: 'Rates, progress, live links and advice: what is moving and is fine.', basis: 'inferred', evidence: 'discovery7 through the modeled camera: a live link reads (140, 212, 255) and the path (164, 214, 255)' },
  fill: { value: '#80b4ff', use: 'The arc of a gauge and the bar of a level while all is fine.', basis: 'inferred', evidence: 'Mielke\'s photo of the vehicle screen, three bars and two arcs beside white numbers: (120 to 147, 164 to 191, 255) before the color that bleeds round them is taken out' },
  nominal: { value: '#a9f257', use: 'Error inside its limit. Attitude errors and the target mark.', basis: 'inferred', evidence: 'discovery9, −0.6° under ROLL' },
  caution: { value: '#ffcb3d', use: 'Off nominal, look soon. Also the worm on the ring when a rate climbs.', basis: 'inferred', evidence: 'discovery9, the arc beside YAW; NASA-STD-3001 V2 F.5.10 uses yellow for caution' },
  degraded: { value: '#ff9d2e', use: 'A subsystem that lost redundancy. Icons only, with a word beside them.', basis: 'inferred', evidence: 'jsc2022e068617, the Power and GNC icons' },
  warning: { value: '#ff4a55', use: 'Act now, and the outline of a command that stops something.', basis: 'inferred', evidence: 'discovery1, the outline of HALT SUIT LEAK CHECK; F.5.10 uses red for warning' },
  /** Red text needs a lighter red than a red line: 6:1 on the canvas, which F.5.10 asks of text. */
  'warning-text': { value: '#ff8a8f', use: 'Red words. The plain warning red is too dark to read at 16 px.', basis: 'standard', evidence: 'NASA-STD-3001 V2 F.5.10 f, contrast of 6:1 or more' },

  bezel: { value: '#2e3138', use: 'The dash that holds the screens and the keys.', basis: 'inferred', evidence: 'discovery7, the ledge under the screens' },
  'bezel-edge': { value: '#4b505a', use: 'The lit edge of the dash.', basis: 'inferred', evidence: 'jsc2022e068617, the ledge in daylight' },
  key: { value: '#0d0e11', use: 'A physical key and the tray it sits in.', basis: 'measured', evidence: 'jsc2022e068617, the EXECUTE key' },
  legend: { value: '#e9eedb', use: 'Backlit words on a physical key. Warmer than the screens on purpose.', basis: 'inferred', evidence: 'Dragon Downlink at 3:26, keys lit in a dark cabin' },
  guard: { value: '#c41f36', use: 'The red lip and outline of a guarded group.', basis: 'measured', evidence: 'jsc2022e068617, the lip under the emergency keys' },
} satisfies TokenGroup;
