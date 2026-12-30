# Tokens

Written by `scripts/meta.mjs` from `src/tokens`. Edit the source, then run `pnpm build`.

`basis` says how far to trust a value. `measured` was read off a photograph. `inferred` is in the photograph, but glare or blur made the number a judgment. `standard` comes from NASA-STD-3001 Volume 2. `ours` was chosen by us, because nothing shows it. Frames named discovery1 to discovery15 and ui1 are listed in [EVIDENCE.md](EVIDENCE.md).

A color has two values. `Dark` is the one from the displays, and the basis speaks of it. `White` is for the class `spx-white`, and for `spx-system` where the reader's system is light. Every one of those is ours.

Sizes, spaces, lines and shapes are in display px, on a screen 1920 wide. Multiply them by `var(--spx-u)`.

## Color

| Variable | Dark | White | Use | Basis | Read from |
| --- | --- | --- | --- | --- | --- |
| `--spx-color-void` | `#040714` | `#c3cad9` | Ground behind a display, and the darkest end of the canvas. | inferred | ui1, the unlit corner of the vehicle screen |
| `--spx-color-canvas` | `#0a1029` | `#ffffff` | Ground of every screen. | inferred | discovery7, the space around the globe: #0f162c before glare is taken out |
| `--spx-color-well` | `#0c1330` | `#f8f9fc` | Inside of a gauge, a HUD ring or a chip that sits on a field. | inferred | discovery9, inside the acceleration gauge |
| `--spx-color-bar` | `#141d40` | `#eef1f7` | The bar along the bottom and the phase rail. | inferred | discovery7 and discovery6 through the modeled camera: (16 to 18, 25 to 27, 60 to 65) |
| `--spx-color-surface` | `#1b284d` | `#e9edf5` | A panel of procedures, a tray of tabs, the inside of a button: anything that lifts off the canvas. | inferred | discovery7 and discovery6 through the modeled camera: (25 to 29, 38 to 41, 74 to 79) |
| `--spx-color-field` | `#2a375e` | `#dce2ee` | The outer area of the Forward View, lighter than the ring it surrounds. | inferred | discovery9, 10 and 1 through the modeled camera, outside the ring: (42 to 53, 55 to 66, 94 to 102) |
| `--spx-color-raised` | `#334c7d` | `#d0d9eb` | The next state in the bar and a caution note. The lightest fill that still carries white text. | inferred | discovery1, the caution note at three places, with the canvas and the inside of the button beside it as the scale: (44 to 53, 71 to 79, 117 to 129); discovery15, the next state |
| `--spx-color-sky` | `#9caabf` | `#a9b8d4` | The half of the attitude ball that is up. Nothing else. | inferred | discovery9 through the modeled camera: (156, 170, 184) where the light falls |
| `--spx-color-text` | `#ffffff` | `#0a1029` | Values, actions and the line someone acts on. | measured | discovery7, clips to white in every frame |
| `--spx-color-text-soft` | `#ccd6f7` | `#414b6e` | Labels, units, conditions: whatever names a value. | inferred | discovery7 through the modeled camera, the row labels beside white values |
| `--spx-color-text-faint` | `#8391be` | `#5f6a8f` | A choice that is off, a link that is down. Never the only copy of a fact. | inferred | discovery9, the station link while it has no signal |
| `--spx-color-text-invert` | `#141d44` | `#ffffff` | Text on a selected, white control. | inferred | discovery7, the picked light level on the cabin screen |
| `--spx-color-line` | `#969ec0` | `#6c779c` | Control outlines and leaders. | inferred | discovery7 and discovery6 through the modeled camera, the outline of the menu button: 2 px at (150, 158, 192) |
| `--spx-color-line-soft` | `#3f4a6e` | `#c8d0e1` | Hairlines, dividers between areas, scroll thumbs and unlit gauge tracks. | inferred | discovery7 through the modeled camera: the strip (72, 79, 114), the rail (59, 67, 98), a check row (60, 72, 109) |
| `--spx-color-line-strong` | `#d3dcf6` | `#1b2750` | The frame round a screen, the HUD ring, the rule under a panel title. | measured | discovery7, the frame line |
| `--spx-color-rate` | `#8cd4ff` | `#0a5fb8` | Rates, progress, live links and advice: what is moving and is fine. | inferred | discovery7 through the modeled camera: a live link reads (140, 212, 255) and the path (164, 214, 255) |
| `--spx-color-fill` | `#80b4ff` | `#2f6bd8` | The arc of a gauge and the bar of a level while all is fine. | inferred | Mielke's photo of the vehicle screen, three bars and two arcs beside white numbers: (120 to 147, 164 to 191, 255) before the color that bleeds round them is taken out |
| `--spx-color-nominal` | `#a9f257` | `#2a7410` | Error inside its limit. Attitude errors and the target mark. | inferred | discovery9, −0.6° under ROLL |
| `--spx-color-caution` | `#ffcb3d` | `#7a5800` | Off nominal, look soon. Also the worm on the ring when a rate climbs. | inferred | discovery9, the arc beside YAW; NASA-STD-3001 V2 F.5.10 uses yellow for caution |
| `--spx-color-degraded` | `#ff9d2e` | `#b34600` | A subsystem that lost redundancy. Icons only, with a word beside them. | inferred | jsc2022e068617, the Power and GNC icons |
| `--spx-color-warning` | `#ff4a55` | `#c81e2c` | Act now, and the outline of a command that stops something. | inferred | discovery1, the outline of HALT SUIT LEAK CHECK; F.5.10 uses red for warning |
| `--spx-color-warning-text` | `#ff8a8f` | `#b01220` | Red words. The plain warning red is too dark to read at 16 px. | standard | NASA-STD-3001 V2 F.5.10 f, contrast of 6:1 or more |
| `--spx-color-bezel` | `#2e3138` | the same | The dash that holds the screens and the keys. | inferred | discovery7, the ledge under the screens |
| `--spx-color-bezel-edge` | `#4b505a` | the same | The lit edge of the dash. | inferred | jsc2022e068617, the ledge in daylight |
| `--spx-color-key` | `#0d0e11` | the same | A physical key and the tray it sits in. | measured | jsc2022e068617, the EXECUTE key |
| `--spx-color-legend` | `#e9eedb` | the same | Backlit words on a physical key. Warmer than the screens on purpose. | inferred | Dragon Downlink at 3:26, keys lit in a dark cabin |
| `--spx-color-guard` | `#c41f36` | the same | The red lip and outline of a guarded group. | measured | jsc2022e068617, the lip under the emergency keys |

## Font

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--spx-font-family` | `'Lato', 'Carlito', 'Helvetica Neue', Arial, sans-serif` | Everything on a screen. | measured | Best letter-shape match of ten typefaces, 0.83; the public docking simulator also loads Lato 300, 400 and 700 |
| `--spx-font-light` | `300` | The T− in front of a clock, and the biggest numbers. | measured | discovery7, T− beside 01:24:51 |
| `--spx-font-regular` | `400` | Labels, numbers and titles. | measured | discovery7, Coast to Trunk Jettison |
| `--spx-font-bold` | `700` | What someone does or reads back: actions, states, steps. | measured | discovery7, FAR FIELD POINTING |

## Size

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--spx-size-fine` | `11` | Labels in the bottom bar and on chips over the Forward View. Never body text. | measured | CURRENT STATE 11.0, POINTING MODE 11.1, FRAME 10.7 |
| `--spx-size-label` | `16` | Capital labels over a value, key legends and chips. | measured | INCLINATION 16.0, ACCELERATION 15.7, CAMERA 15.9 |
| `--spx-size-body` | `20` | Rows, notes and commands. | measured | 30° sustained attitude error 19.9, FAR FIELD POINTING 20.6, the caution note 20.0 |
| `--spx-size-heading` | `24` | Panel titles, numbered steps and secondary readouts. | measured | Crew Interrupt Conditions 24.0, 28° 15.00′ N 24.5 |
| `--spx-size-title` | `32` | The name of a phase or a procedure. One per column. | measured | Coast to Trunk Jettison 31.7, 4.011 - Suit Leak Check 31.0 |
| `--spx-size-readout` | `40` | Telemetry, clocks and gauge values. | measured | 01:24:51 41.5, 393.3 40.3, 0.00g 38.5 |
| `--spx-size-display` | `72` | One set of numbers a screen is about, such as audio levels. | measured | The 100 under MAIN, 71.8 |

## Space

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--spx-space-hair` | `4` | A label and the value under it. | measured | discovery7, ALTITUDE over 393.3km |
| `--spx-space-tight` | `8` | Two buttons that belong together; an icon and its word. | measured | discovery7, between a panel icon and its title |
| `--spx-space-row` | `16` | Rows in a panel. | measured | discovery7, rows 40 px apart at 20 px type |
| `--spx-space-inset` | `32` | From a panel's edge to its text. | measured | discovery7, 144 to 176 |
| `--spx-space-group` | `40` | Between one step and the next. | inferred | discovery7, steps 1 and 2 |
| `--spx-space-panel` | `16` | Between two panels. | measured | discovery7, 439 to 455 |

## Line

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--spx-line-hair` | `1` | Dividers inside a panel. | measured | discovery7, the rows around ENTRY ENABLED |
| `--spx-line-control` | `2` | Outlines of controls and the rule under a panel title. | measured | discovery7, the back button |
| `--spx-line-frame` | `3` | The frame round a screen and the HUD ring. | measured | discovery9, the ring |
| `--spx-line-active` | `6` | The bar under the place you are. | measured | discovery7, under the orbit icon |

## Shape

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--spx-shape-chamfer` | `28` | The 45° cut in a frame's lower corners. | measured | discovery6 and discovery7, both lower corners |
| `--spx-shape-control` | `3` | Corner of a control. | measured | discovery1, INITIATE SUIT LEAK CHECK |
| `--spx-shape-well` | `40` | Corner of the Forward View's field. | measured | discovery9, 1 and 10, four corners of the field |
| `--spx-shape-target` | `64` | Smallest thing a gloved finger is asked to press. | measured | discovery7, buttons 60 to 72 px; SpaceX says a minimum exists and gives no number |
| `--spx-shape-bar` | `72` | Height of the bar along the bottom. | measured | the same in six frames, 1008 to 1080 |
| `--spx-shape-top` | `100` | Height of the telemetry strip, inside the frame. | measured | discovery4, 6 and 7, 10 to 110 |
| `--spx-shape-rail` | `114` | Width of the folded phase rail, inside the frame. | measured | discovery4, 6 and 7, 10 to 124 |

## Motion

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--spx-motion-press` | `80ms` | A control answering a finger. | standard | NASA-STD-3001 V2 Table 10.2-1, 0.1 s for a press |
| `--spx-motion-change` | `180ms` | A selection moving, a value changing color, a key coming back up. | ours | No footage shows it |
| `--spx-motion-glide` | `420ms` | A needle, a bar or a ball on its way to a new value. Nine tenths of the way is done in 180 ms. | ours | No footage shows it |
| `--spx-motion-arrive` | `220ms` | An alert coming into its list. | ours | No footage shows it, and it stays inside the 0.5 s of Table 10.2-1 |
| `--spx-motion-enter` | `260ms` | A dialog, a tray or a guard opening. | standard | Table 10.2-1, 0.5 s for a popup, and this stays well inside it |
| `--spx-motion-leave` | `140ms` | Whatever closes. It is done with, so it goes quicker than it came. | ours | No footage shows it |
| `--spx-motion-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything that moves. | ours | No footage shows it |
| `--spx-motion-flash-slow` | `1250ms` | A caution that nobody has seen yet. 0.8 Hz, lit 70% of the time. | standard | NASA-STD-3001 V2 F.5.11 |
