# Tokens

Written by `scripts/meta.mjs` from `src/tokens`. Edit the source, then run `pnpm build`.

`basis` says how far to trust a value. `measured` was read off a photograph. `inferred` is in the photograph, but glare or blur made the number a judgement. `standard` comes from NASA-STD-3001 Volume 2. `ours` was chosen by us, because nothing shows it. Frames named discovery1 to discovery15 and ui1 are listed in [EVIDENCE.md](EVIDENCE.md).

Sizes, spaces, lines and shapes are in display px, on a screen 1920 wide. Multiply them by `var(--qd-u)`.

## Color

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--qd-color-void` | `#040714` | Ground behind a display, and the darkest end of the canvas. | inferred | ui1, the unlit corner of the vehicle screen |
| `--qd-color-canvas` | `#0a1029` | Ground of every screen. | inferred | discovery7, the space around the globe: #0f162c before glare is taken out |
| `--qd-color-well` | `#0c1330` | Inside of a gauge, a HUD ring or a chip that sits on a field. | inferred | discovery9, inside the acceleration gauge |
| `--qd-color-bar` | `#141d44` | The bar along the bottom and the phase rail. | inferred | discovery7, #23365d in the bar and #27355f in the rail before glare |
| `--qd-color-surface` | `#1c2858` | A panel of procedures, a tray of tabs, anything that groups rows. | inferred | discovery7, #344a6e before glare |
| `--qd-color-field` | `#25346c` | The outer area of the Forward View, lighter than the ring it surrounds. | inferred | discovery9, the four quadrants outside the ring |
| `--qd-color-raised` | `#4a639f` | The next state in the bar and a caution note. The lightest fill that still carries white text. | inferred | discovery1, the caution note; discovery15, the next state |
| `--qd-color-text` | `#ffffff` | Values, actions and the line someone acts on. | measured | discovery7, clips to white in every frame |
| `--qd-color-text-soft` | `#aebbe0` | Labels, units, conditions: whatever names a value. | inferred | discovery7, ACTIVE PHASE beside Deorbit Coast |
| `--qd-color-text-faint` | `#8290bd` | A choice that is off, a link that is down. Never the only copy of a fact. | inferred | discovery9, the station link while it has no signal |
| `--qd-color-text-invert` | `#141d44` | Text on a selected, white control. | inferred | discovery7, the picked light level on the cabin screen |
| `--qd-color-line` | `#6f7eb4` | Control outlines, dividers and leaders. | inferred | discovery7, the outline of the Settings button |
| `--qd-color-line-soft` | `#36447c` | Hairlines inside a panel and unlit gauge tracks. | inferred | discovery9, the outline of the thruster map |
| `--qd-color-line-strong` | `#dfe5fb` | The frame round a screen, the HUD ring, the rule under a panel title. | measured | discovery7, the frame line |
| `--qd-color-rate` | `#5fb4ff` | Rates, progress, live links and advice: what is moving and is fine. | inferred | discovery9, 123.4°/m; ui1, the charge bars at #5f8de3 through motion blur |
| `--qd-color-nominal` | `#a9f257` | Error inside its limit. Attitude errors and the target mark. | inferred | discovery9, −0.6° under ROLL |
| `--qd-color-caution` | `#ffcb3d` | Off nominal, look soon. Also the worm on the ring when a rate climbs. | inferred | discovery9, the arc beside YAW; NASA-STD-3001 V2 F.5.10 uses yellow for caution |
| `--qd-color-degraded` | `#ff9d2e` | A subsystem that lost redundancy. Icons only, with a word beside them. | inferred | jsc2022e068617, the Power and GNC icons |
| `--qd-color-warning` | `#ff4a55` | Act now, and the outline of a command that stops something. | inferred | discovery1, the outline of HALT SUIT LEAK CHECK; F.5.10 uses red for warning |
| `--qd-color-warning-text` | `#ff7b81` | Red words. The plain warning red is too dark to read at 16 px. | standard | NASA-STD-3001 V2 F.5.10 f, contrast of 6:1 or more |
| `--qd-color-bezel` | `#2e3138` | The dash that holds the screens and the keys. | inferred | discovery7, the ledge under the screens |
| `--qd-color-bezel-edge` | `#4b505a` | The lit edge of the dash. | inferred | jsc2022e068617, the ledge in daylight |
| `--qd-color-key` | `#0d0e11` | A physical key and the tray it sits in. | measured | jsc2022e068617, the EXECUTE key |
| `--qd-color-legend` | `#e9eedb` | Backlit words on a physical key. Warmer than the screens on purpose. | inferred | Dragon Downlink at 3:26, keys lit in a dark cabin |
| `--qd-color-guard` | `#c41f36` | The red lip and outline of a guarded group. | measured | jsc2022e068617, the lip under the emergency keys |

## Font

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--qd-font-family` | `'Lato', 'Carlito', 'Helvetica Neue', Arial, sans-serif` | Everything on a screen. | measured | Best letter-shape match of ten typefaces, 0.83; the public docking simulator also loads Lato 300, 400 and 700 |
| `--qd-font-light` | `300` | The T− in front of a clock, and the biggest numbers. | measured | discovery7, T− beside 01:24:51 |
| `--qd-font-regular` | `400` | Labels, numbers and titles. | measured | discovery7, Coast to Trunk Jettison |
| `--qd-font-bold` | `700` | What someone does or reads back: actions, states, steps. | measured | discovery7, FAR FIELD POINTING |

## Size

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--qd-size-fine` | `11` | Labels in the bottom bar and on chips over the Forward View. Never body text. | measured | CURRENT STATE 11.0, POINTING MODE 11.1, FRAME 10.7 |
| `--qd-size-label` | `16` | Capital labels over a value, key legends and chips. | measured | INCLINATION 16.0, ACCELERATION 15.7, CAMERA 15.9 |
| `--qd-size-body` | `20` | Rows, notes and commands. | measured | 30° sustained attitude error 19.9, FAR FIELD POINTING 20.6, the caution note 20.0 |
| `--qd-size-heading` | `24` | Panel titles, numbered steps and secondary readouts. | measured | Crew Interrupt Conditions 24.0, 28° 15.00′ N 24.5 |
| `--qd-size-title` | `32` | The name of a phase or a procedure. One per column. | measured | Coast to Trunk Jettison 31.7, 4.011 - Suit Leak Check 31.0 |
| `--qd-size-readout` | `40` | Telemetry, clocks and gauge values. | measured | 01:24:51 41.5, 393.3 40.3, 0.00g 38.5 |
| `--qd-size-display` | `72` | One set of numbers a screen is about, such as audio levels. | measured | The 100 under MAIN, 71.8 |

## Space

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--qd-space-hair` | `4` | A label and the value under it. | measured | discovery7, ALTITUDE over 393.3km |
| `--qd-space-tight` | `8` | Two buttons that belong together; an icon and its word. | measured | discovery7, the back and forward buttons, 9 px apart |
| `--qd-space-row` | `16` | Rows in a panel. | measured | discovery7, rows 40 px apart at 20 px type |
| `--qd-space-inset` | `32` | From a panel’s edge to its text. | measured | discovery7, 136 to 168 |
| `--qd-space-group` | `40` | Between one step and the next. | inferred | discovery7, steps 1 and 2 |
| `--qd-space-panel` | `16` | Between two panels. | measured | discovery7, 428 to 447 |

## Line

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--qd-line-hair` | `1` | Dividers inside a panel. | measured | discovery7, the rows around ENTRY ENABLED |
| `--qd-line-control` | `2` | Outlines of controls and the rule under a panel title. | measured | discovery7, the back button |
| `--qd-line-frame` | `3` | The frame round a screen and the HUD ring. | measured | discovery9, the ring |
| `--qd-line-active` | `6` | The bar under the place you are. | measured | discovery7, under the orbit icon |

## Shape

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--qd-shape-chamfer` | `36` | The 45° cut in a frame’s lower corners. | measured | discovery7 and discovery9, lower right |
| `--qd-shape-control` | `3` | Corner of a control. | measured | discovery1, INITIATE SUIT LEAK CHECK |
| `--qd-shape-well` | `32` | Corner of the Forward View’s field. | measured | discovery9, upper right of the field |
| `--qd-shape-target` | `64` | Smallest thing a gloved finger is asked to press. | measured | discovery7, buttons 60 to 68 px; SpaceX says a minimum exists and gives no number |
| `--qd-shape-bar` | `84` | Height of the bar along the bottom. | measured | discovery7, 996 to 1080 |
| `--qd-shape-top` | `92` | Height of the telemetry strip, inside the frame. | measured | discovery7, 10 to 102 |
| `--qd-shape-rail` | `106` | Width of the folded phase rail, inside the frame. | measured | discovery7, 10 to 116 |

## Motion

| Variable | Value | Use | Basis | Read from |
| --- | --- | --- | --- | --- |
| `--qd-motion-press` | `80ms` | A control answering a finger. | standard | NASA-STD-3001 V2 Table 10.2-1, 0.1 s for a press |
| `--qd-motion-change` | `180ms` | A selection moving, a value changing colour. | ours | No footage shows it |
| `--qd-motion-enter` | `260ms` | A dialog, a guard or a rail opening. | standard | Table 10.2-1, 0.5 s for a popup, and this stays well inside it |
| `--qd-motion-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything that moves. | ours | No footage shows it |
| `--qd-motion-flash-slow` | `1250ms` | A caution that nobody has seen yet. 0.8 Hz, lit 70% of the time. | standard | NASA-STD-3001 V2 F.5.11 |
