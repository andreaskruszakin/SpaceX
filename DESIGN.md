---
version: alpha
name: SpaceX Unofficial Design System
description: Unofficial. Dark flight displays for status and control screens, rebuilt by a fan from photographs of Crew Dragon. It does not describe spacex.com.
colors:
  primary: "#ffffff" # the same white as text
  void: "#020304" # inferred, darker than the ground of a screen
  canvas: "#060a0e" # inferred, the docking film
  well: "#0c1117" # inferred, the docking film
  bar: "#10161d" # inferred, discovery7 and discovery6
  surface: "#151c23" # inferred, the button in SpaceX's docking simulator
  field: "#232b33" # inferred, discovery9
  raised: "#395071" # inferred, the docking film
  text: "#ffffff" # measured, discovery7
  text-soft: "#cad3dc" # inferred, the lightness of the row labels in discovery7 and of a label in the docking film
  text-faint: "#89929a" # inferred, discovery9
  text-invert: "#151c23" # inferred, the ground of a button
  line: "#98a1aa" # inferred, the lightness of the outline of the menu button
  line-soft: "#414950" # inferred, the lightness of the strip
  line-strong: "#d9dfe4" # inferred, the lightness of the frame line in discovery7
  rate: "#24d2fd" # inferred, the rates in SpaceX's docking simulator
  fill: "#00a2ff" # inferred, the docking film
  nominal: "#2aff00" # inferred, an error inside its limit in SpaceX's docking simulator
  caution: "#ffcb3d" # inferred, discovery9
  degraded: "#ff9d2e" # inferred, jsc2022e068617
  warning: "#ff4a55" # inferred, discovery1
  warning-text: "#ff8a8f" # standard, NASA-STD-3001 V2 F.5.10 f
  key: "#0d0e11" # measured, jsc2022e068617
  legend: "#e9eedb" # inferred, Dragon Downlink at 3:26
typography:
  display: # measured, The 100 under MAIN
    fontFamily: Lato
    fontSize: 72px
    fontWeight: 300
    lineHeight: 1
  readout: # measured, 01:24:51 41.5
    fontFamily: Lato
    fontSize: 40px
    fontWeight: 400
    lineHeight: 1
  title: # measured, Coast to Trunk Jettison 31.7
    fontFamily: Lato
    fontSize: 32px
    fontWeight: 400
    lineHeight: 1.1
  heading: # measured, Crew Interrupt Conditions 24.0
    fontFamily: Lato
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.15
  body: # measured, 30° sustained attitude error 19.9
    fontFamily: Lato
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.4
  label: # measured, INCLINATION 16.0
    fontFamily: Lato
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0.02em
  fine: # measured, CURRENT STATE 11.0
    fontFamily: Lato
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0.02em
rounded:
  none: 0px # ours, a panel has square corners
  control: 3px # measured, discovery1
spacing:
  hair: 4px # measured, discovery7
  tight: 8px # measured, discovery7
  row: 16px # measured, discovery7
  inset: 32px # measured, discovery7
  group: 40px # inferred, discovery7
  panel: 16px # measured, discovery7
  line-hair: 1px # measured, discovery7
  line-control: 2px # measured, discovery7
  line-frame: 3px # measured, discovery9
  line-active: 6px # measured, discovery7
  chamfer: 28px # measured, discovery6 and discovery7
  target: 64px # measured, discovery7
  bar: 72px # measured, the same in six frames
  top: 100px # measured, discovery4
motion:
  press: # standard, NASA-STD-3001 V2 Table 10.2-1
    duration: 80ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  change: # ours, No footage shows it
    duration: 180ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  glide: # ours, No footage shows it
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  arrive: # ours, No footage shows it
    duration: 220ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  enter: # standard, Table 10.2-1
    duration: 260ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  leave: # ours, No footage shows it
    duration: 140ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  flash-slow: # standard, NASA-STD-3001 V2 F.5.11
    duration: 1250ms
    timingFunction: steps(1, end)
components:
  window:
    backgroundColor: "{colors.void}"
  display:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    width: 1920px
    height: 1080px
  display-frame:
    backgroundColor: "{colors.line-strong}"
    height: "{spacing.line-frame}"
  strip:
    backgroundColor: "{colors.canvas}"
    height: "{spacing.top}"
  divider:
    backgroundColor: "{colors.line-soft}"
    height: "{spacing.line-control}"
  bar:
    backgroundColor: "{colors.bar}"
    textColor: "{colors.text-soft}"
    height: "{spacing.bar}"
  bar-next:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
  readout-label:
    textColor: "{colors.text-soft}"
    typography: "{typography.label}"
  readout-value:
    textColor: "{colors.text}"
    typography: "{typography.readout}"
  readout-rate:
    textColor: "{colors.rate}"
  readout-nominal:
    textColor: "{colors.nominal}"
  readout-caution:
    textColor: "{colors.caution}"
  readout-warning:
    textColor: "{colors.warning-text}"
  gauge-arc:
    backgroundColor: "{colors.fill}"
    size: 196px
  gauge-well:
    backgroundColor: "{colors.well}"
    textColor: "{colors.text}"
  level-track:
    backgroundColor: "{colors.line-soft}"
    height: 12px
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "{spacing.inset}"
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: 72px
    padding: 8px 28px
  button-outline:
    backgroundColor: "{colors.line}"
    height: "{spacing.line-control}"
  button-hover:
    backgroundColor: "{colors.field}"
  button-pressed:
    backgroundColor: "{colors.raised}"
  button-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-invert}"
  button-disabled:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-faint}"
  key:
    backgroundColor: "{colors.key}"
    textColor: "{colors.legend}"
    width: 136px
    height: 124px
  alert-warning:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    height: "{spacing.target}"
  alert-warning-edge:
    backgroundColor: "{colors.warning}"
    width: "{spacing.line-active}"
  alert-caution-edge:
    backgroundColor: "{colors.caution}"
    width: "{spacing.line-active}"
  icon-degraded:
    textColor: "{colors.degraded}"
---

# SpaceX Unofficial Design System

This file is unofficial. A fan rebuilt the flight displays of Crew Dragon from photographs, and these are the values and the rules.
SpaceX and NASA did not make or approve it. It does not describe spacex.com.

Use it for a screen that shows the state of something and lets a person act on it. You need no package: the HTML and CSS are under [Components](#components).

The comment beside a value says where it comes from. `measured` and `inferred` values were read from a photograph, `standard` is NASA-STD-3001, and `ours` is a choice of this project. A name such as `discovery7` is a photograph on [this list](https://spacexdesign.dev/evidence/photographs/).

## Overview

While all is well, a screen is dark gray, white and nearly still.

| Part | Where | Size | Holds |
| --- | --- | --- | --- |
| Frame | 7 px in from the edge | 3 px line, both lower corners cut at 45° by 28 px | Everything except the bar |
| Strip | Inside the frame | 100 px | Where the flight is on the left, 3 to 5 numbers on the right |
| Middle | Between them | What is left | One subject |
| Bar | Under the frame | 72 px | 5 places at most |

A screen is 1920 by 1080 display px, and everything on it scales together.

## Colors

A healthy value is white. Every color has one meaning, with a word or a glyph beside it.

| Color | Use it for |
| --- | --- |
| `text`, white | A value |
| `rate`, blue | A rate, progress or a link |
| `fill`, a deeper blue | How full or how far round, on arcs and bars only |
| `nominal`, green | An error inside its limit, such as 0.6° off in roll |
| `caution`, yellow | Someone should look soon |
| `degraded`, orange | A system that lost its spare. Icons only, with a word beside them |
| `warning`, red | Someone must act now. Lines and glyphs |
| `warning-text`, light red | The same in words, because plain red measures 5.2:1 on a panel |

Ask first if something is wrong. A problem that also moves is red or yellow, never blue.

### Green is for an error

Green marks a number that should be zero and is close. A cabin at 14.7 psia has no error, so it is white.

### A word or a glyph beside a color

About one man in twelve has trouble telling red from green.

### What is selected is white

Fill it with `text` and set its words in `text-invert`. Blue already means a change.

### Text

| Color | For |
| --- | --- |
| `text` | The value, and what someone does |
| `text-soft` | What names the value: labels, units, conditions |
| `text-faint` | A choice that is off or a link that is down. At 5.4:1 on a panel it is below NASA's 6:1, so show the fact somewhere else too |
| `text-invert` | Words on a selected white control, and nowhere else |

## Typography

One family, [Lato](../FONT.md), in three weights. All digits are equally wide, so a running clock stands still.

### Seven sizes

| Token | Display px | Use | How many |
| --- | --- | --- | --- |
| `display` | 72 | The numbers a screen is about, such as sound levels | One set per screen |
| `readout` | 40 | Telemetry, clocks, gauges | As needed |
| `title` | 32 | The name of a phase or a procedure | One per column |
| `heading` | 24 | Panel titles, numbered steps, second readouts | As needed |
| `body` | 20 | Rows, notes, commands | As needed |
| `label` | 16 | Capital labels over a value, chips | As needed |
| `fine` | 11 | Labels in the bar and on chips | Never a sentence |

Use no other size in your own parts.

### Bold for commands and answers

| Weight | For | Example |
| --- | --- | --- |
| `bold`, 700 | What someone says, presses or reads back | FAR FIELD POINTING, step 2, RUNNING |
| `regular`, 400 | Everything else: labels, telemetry, titles, conditions | 30° sustained attitude error |
| `light`, 300 | Numbers at 72, and the T− in front of a clock | T− |

Telemetry stays at 400, because its size already sets it apart.

### Capitals for a label, never for a sentence

Labels over a value, commands and states are in capitals. Titles, steps, notes and sentences are not.

Write the HTML in ordinary case. The class `label` sets the capitals, 0.02em apart. Space no other text.

### The unit is part of the number

It follows without a gap at three quarters of the size: 393.3km, 14.7psia.

### A minus as wide as a digit

Write `−` (U+2212). A hyphen makes the column jump.

## Layout

### One unit for every length

`--spx-u` is one display px. Write every length as a number times it.

| Where | `--spx-u` | Made for |
| --- | --- | --- |
| Inside `.spx-display` | Its width ÷ 1920 | A screen that scales like a picture |
| `.spx` on a page | 1px | A glove at arm's length. Targets are 64px |
| `.spx` with `--spx-u: 0.75px` | 0.75px | A mouse at a desk. Targets are 48px |

`.spx-display` never reflows, so give it at least 900 CSS px of width. Build a tool or a dashboard without it.

### Space

| Token | px | Between |
| --- | --- | --- |
| `hair` | 4 | A label and its value |
| `tight` | 8 | Two buttons that belong together, an icon and its word |
| `row` | 16 | Rows in a panel |
| `panel` | 16 | Two panels |
| `inset` | 32 | A panel's edge and its text |
| `group` | 40 | One step and the next |

### Things you press

Make them 64 by 64 display px, at least 8 apart, and never under 60.

## Elevation & Depth

A lighter ground lifts a panel. It has no shadow, no gradient and no blur.

| Ground | For | Never for |
| --- | --- | --- |
| `void` | Behind a display | Anything inside one |
| `canvas` | The ground of a screen | A panel |
| `well` | Inside a gauge, a ring, a chip over a picture | A group of rows |
| `bar` | The bottom bar | Content |
| `surface` | A panel, the inside of a button | A second panel inside the first |
| `field` | A button under the pointer | Panels |
| `raised` | The next state in the bar, a caution note | Buttons |

## Shapes

Cut the two lower corners only. The upper two are rounded by 10 px.

| Shape | px | Use |
| --- | --- | --- |
| Line, `hair` | 1 | Dividers inside a panel. |
| Line, `control` | 2 | Outlines of controls and the rule under a panel title. |
| Line, `frame` | 3 | The frame round a screen and the HUD ring. |
| Line, `active` | 6 | The bar under the place you are. |
| `control` | 3 | Corner of a control. |
| `chamfer` | 28 | The 45° cut in a frame's lower corners. |

### A glyph of your own

Draw it on a grid of 32 px, filled or with 2 px lines, in `currentColor`.

```html
<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 4V28M4 16H28"/></svg>
```

## Motion & Micro-interaction

Motion shows where a value or a thing came from. Then it stops.

Set `value` once. Never count up to it: a number on the way is one nobody measured.

| What | How it moves | Time |
| --- | --- | --- |
| Anything under a finger | Goes down, then comes back slower | `press` 80 ms, `change` 180 ms |
| A needle, a bar, a ring | Glides to the new value | `glide` 420 ms |
| An alert | Fades in and rises 8 px | in `arrive` 220 ms, out `leave` 140 ms |
| An armed command | Its edge fills once, then the command lets go | 30 s |

### What stands still

- Everything, for a reader who asked for less motion.
- The first drawing of a page: its values, alerts and trays are in place.
- Layout. A box never grows or pushes its neighbors.
- Everything in between. Only the glyph of an unseen alert repeats, at 0.8 Hz.

## Voice & Content Strategy

The reader wears a helmet, watches two other things, and may read your words over a radio.

### Labels name the quantity

Use one to three words in ordinary case. The class `label` sets the capitals.

### Buttons start with the verb

Then name what it acts on. A pair keeps the same words after the verb: "Halt suit leak check".

Never write "OK", "Submit" or "Yes".

### One action per step

- Start with the verb: Verify, Monitor, Close, Report.
- Name a thing as the screen or the key does: "Select FAR FIELD POINTING".
- Put a condition first: "After ground GO, verify entry is enabled".

### Alerts name the system first

Then say what it does, in about four words. Leave out "error", "please" and exclamation marks.

### Numbers keep their shape

- Give each one a unit, and a zero before the decimal point.
- Keep the same decimals for one quantity everywhere.

| Number | Write |
| --- | --- |
| Before an event | `T−` |
| After an event | `T+` |
| Attitude | P, Y, R in degrees |
| A turning rate | Degrees a minute, `°/m` |

## Components

Each class has the name of the element in the npm package. Put the styles in one stylesheet, in this order, and use no other library.

### The page

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@600&family=Lato:wght@300;400;700&display=swap">
```

```css
:root {
  --spx-u: 1px;
  --spx-font-family: 'Lato', 'Carlito', 'Helvetica Neue', Arial, sans-serif;
  --spx-color-void: #020304;
  --spx-color-canvas: #060a0e;
  --spx-color-well: #0c1117;
  --spx-color-bar: #10161d;
  --spx-color-surface: #151c23;
  --spx-color-field: #232b33;
  --spx-color-raised: #395071;
  --spx-color-text: #ffffff;
  --spx-color-text-soft: #cad3dc;
  --spx-color-text-faint: #89929a;
  --spx-color-text-invert: #151c23;
  --spx-color-line: #98a1aa;
  --spx-color-line-soft: #414950;
  --spx-color-line-strong: #d9dfe4;
  --spx-color-rate: #24d2fd;
  --spx-color-fill: #00a2ff;
  --spx-color-nominal: #2aff00;
  --spx-color-caution: #ffcb3d;
  --spx-color-degraded: #ff9d2e;
  --spx-color-warning: #ff4a55;
  --spx-color-warning-text: #ff8a8f;
  --spx-color-key: #0d0e11;
  --spx-color-legend: #e9eedb;
  --spx-motion-press: 80ms;
  --spx-motion-change: 180ms;
  --spx-motion-glide: 420ms;
  --spx-motion-arrive: 220ms;
  --spx-motion-enter: 260ms;
  --spx-motion-leave: 140ms;
  --spx-motion-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --spx-motion-flash-slow: 1250ms;
}
.spx, .spx * { box-sizing: border-box; }
.spx {
  margin: 0;
  background: var(--spx-color-canvas);
  color: var(--spx-color-text);
  font: 400 calc(20 * var(--spx-u)) / 1.4 var(--spx-font-family);
  font-variant-numeric: lining-nums tabular-nums;
}
.spx :is(h1, h2, h3, p, dl, dd, ul, ol) { margin: 0; padding: 0; font: inherit; list-style: none; }
.spx h1 { font-size: calc(32 * var(--spx-u)); line-height: 1.1; }
.spx svg { flex: none; width: calc(var(--icon, 32) * var(--spx-u)); aspect-ratio: 1; }
.spx button { font: inherit; color: inherit; cursor: pointer; user-select: none; touch-action: manipulation; }
.spx :focus-visible { outline: calc(3 * var(--spx-u)) solid var(--spx-color-rate); outline-offset: calc(3 * var(--spx-u)); }
.spx .label {
  color: var(--spx-color-text-soft);
  font: 400 calc(16 * var(--spx-u)) / 1.2 var(--spx-font-family);
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
/* The color of a state: words take --tone, lines and glyphs take --tone-line. A healthy value has no data-status. */
[data-status='rate'] { --tone: var(--spx-color-rate); --tone-line: var(--spx-color-rate); }
[data-status='nominal'] { --tone: var(--spx-color-nominal); --tone-line: var(--spx-color-nominal); }
[data-status='caution'] { --tone: var(--spx-color-caution); --tone-line: var(--spx-color-caution); }
[data-status='warning'] { --tone: var(--spx-color-warning-text); --tone-line: var(--spx-color-warning); }
@media (prefers-reduced-motion: reduce) {
  .spx *, .spx *::before, .spx *::after { transition: none !important; animation: none !important; }
}
```

### Display and strip

One whole screen. It fills the window at 16 by 9.

```css
.spx:has(> .spx-display) { display: grid; place-content: center; min-height: 100vh; background: var(--spx-color-void); }
.spx-display { --spx-u: calc(min(100vw, 100vh * 16 / 9) / 1920); position: relative; width: calc(1920 * var(--spx-u)); height: calc(1080 * var(--spx-u)); overflow: hidden; background: var(--spx-color-bar); font-size: calc(20 * var(--spx-u)); }
.spx-frame, .spx-frame::before { --cut: calc(28 * var(--spx-u)); position: absolute; border-radius: calc(10 * var(--spx-u)) calc(10 * var(--spx-u)) 0 0; clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--cut)), calc(100% - var(--cut)) 100%, var(--cut) 100%, 0 calc(100% - var(--cut))); }
.spx-frame { inset: calc(7 * var(--spx-u)) calc(7 * var(--spx-u)) calc(71 * var(--spx-u)); display: grid; grid-template-rows: auto minmax(0, 1fr); padding: calc(3 * var(--spx-u)); background: color-mix(in srgb, var(--spx-color-line-strong) 80%, var(--spx-color-bar)); }
.spx-frame::before { --cut: calc((28 - 0.586 * 3) * var(--spx-u)); content: ''; inset: calc(3 * var(--spx-u)); background: var(--spx-color-canvas); }
.spx-frame > * { position: relative; }
.spx-strip { display: flex; align-items: start; gap: calc(50 * var(--spx-u)); height: calc(100 * var(--spx-u)); padding: calc(17 * var(--spx-u)) calc(20 * var(--spx-u)) 0; border-bottom: calc(2 * var(--spx-u)) solid var(--spx-color-line-soft); }
.spx-strip .numbers { display: flex; margin-left: auto; }
.spx-strip .numbers > * { min-width: calc(205 * var(--spx-u)); }
```

```html
<body class="spx">
  <main class="spx-display" aria-label="Orbit">
    <div class="spx-frame">
      <header class="spx-strip">
        <div class="spx-readout heading"><span class="label">Active phase</span><span class="value">Deorbit Coast</span></div>
        <div class="numbers">
          <div class="spx-readout"><span class="label">Altitude</span><span class="value">393.3<span class="unit">km</span></span></div>
          <div class="spx-readout"><span class="label">Apogee</span><span class="value">416.2<span class="unit">km</span></span></div>
        </div>
      </header>
      <div><!-- The middle: one subject --></div>
    </div>
    <footer class="spx-bar"><!-- The bar, below --></footer>
  </main>
</body>
```

### Bar

- The same five places, in the same order, on every screen.
- Write in `next` what starts by itself soon. Leave it empty at other times.

```css
.spx-bar { position: absolute; inset: auto 0 0; display: grid; grid-template-columns: calc(839 * var(--spx-u)) calc(243 * var(--spx-u)) 1fr auto; align-items: center; height: calc(72 * var(--spx-u)); background: var(--spx-color-bar); }
.spx-bar .places { display: flex; align-items: center; justify-content: space-between; height: 100%; padding-inline: calc(19 * var(--spx-u)); }
.spx-bar nav { display: flex; height: 100%; }
.spx-bar a { --icon: 55; position: relative; display: grid; place-items: center; width: calc(82 * var(--spx-u)); color: var(--spx-color-text-soft); }
.spx-bar a:hover, .spx-bar a[aria-current] { color: var(--spx-color-text); }
.spx-bar a[aria-current]::after { content: ''; position: absolute; inset: auto 0 0; height: calc(6 * var(--spx-u)); background: currentColor; }
.spx-bar .next { display: grid; place-items: center; align-self: stretch; margin-block: calc(9 * var(--spx-u)); padding-inline: calc(10 * var(--spx-u)); background: var(--spx-color-well); font-size: calc(14 * var(--spx-u)); font-weight: 700; line-height: 1.2; text-align: center; }
.spx-bar .next:not(:empty) { background: var(--spx-color-raised); }
.spx-bar > .spx-readout { margin-left: calc(20 * var(--spx-u)); }
.spx-bar time { padding-inline: calc(14 * var(--spx-u)) calc(21 * var(--spx-u)); border-left: calc(2 * var(--spx-u)) solid var(--spx-color-line-soft); color: var(--spx-color-text-soft); font-size: calc(16 * var(--spx-u)); line-height: calc(48 * var(--spx-u)); }
```

```html
<footer class="spx-bar">
  <div class="places">
    <nav aria-label="Screens"><a href="#orbit" aria-label="Orbit" aria-current="page"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6.4" fill="currentColor"/><path d="M10.4 6.2A11.3 11.3 0 0 1 25.8 21.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="butt" stroke-linejoin="round"/><path d="M21.6 25.8A11.3 11.3 0 0 1 6.2 10.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="butt" stroke-linejoin="round"/><circle cx="8" cy="8" r="2.5" fill="currentColor"/><circle cx="24" cy="24" r="2.5" fill="currentColor"/></svg></a><a href="#vehicle" aria-label="Vehicle"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.4C21.4 7.6 25.4 16.4 25.8 27.4H6.2C6.6 16.4 10.6 7.6 16 3.4ZM16 8.6A4.8 7.6 0 1 0 16 23.8A4.8 7.6 0 1 0 16 8.6Z" fill="currentColor" fill-rule="evenodd"/><path d="M16 12.6C17.7 15 18.3 16.6 18.3 18A2.3 2.3 0 0 1 13.7 18C13.7 16.6 14.3 15 16 12.6Z" fill="currentColor" fill-rule="evenodd"/></svg></a><a href="#settings" aria-label="Settings"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M14.44 3.70L17.56 3.70L18.53 6.74L20.76 7.66L23.59 6.20L25.80 8.41L24.34 11.24L25.26 13.47L28.30 14.44L28.30 17.56L25.26 18.53L24.34 20.76L25.80 23.59L23.59 25.80L20.76 24.34L18.53 25.26L17.56 28.30L14.44 28.30L13.47 25.26L11.24 24.34L8.41 25.80L6.20 23.59L7.66 20.76L6.74 18.53L3.70 17.56L3.70 14.44L6.74 13.47L7.66 11.24L6.20 8.41L8.41 6.20L11.24 7.66L13.47 6.74Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 10.8C18.4 13.8 19.6 15.7 19.6 17.4A3.6 3.6 0 0 1 12.4 17.4C12.4 15.7 13.6 13.8 16 10.8Z" fill="currentColor" fill-rule="evenodd"/></svg></a></nav>
    <div class="spx-readout fine"><span class="label">Current state</span><span class="value">Far Field Pointing</span></div>
  </div>
  <div class="next" role="status"></div>
  <div class="spx-readout fine"><span class="label">Pointing mode</span><span class="value">Sun + GEO</span></div>
  <time>79/14:23:55Z</time>
</footer>
```

### Readout

A label over a value: a number with its unit, or a few words.

```css
.spx-readout { display: inline-grid; justify-items: start; gap: calc(4 * var(--spx-u)); white-space: nowrap; }
.spx-readout .value { color: var(--tone, var(--spx-color-text)); font-size: calc(40 * var(--spx-u)); line-height: 1; }
.spx-readout:not(.heading, .fine) .label { padding-left: calc(2.6 * var(--spx-u)); }
.spx-readout .unit { margin-left: 0.04em; font-size: 0.78em; }
.spx-readout.heading { gap: calc(9 * var(--spx-u)); }
.spx-readout.heading .value { font-size: calc(24 * var(--spx-u)); font-weight: 700; line-height: 1.1; }
.spx-readout.fine { gap: calc(3 * var(--spx-u)); }
.spx-readout.fine .label { font-size: calc(11 * var(--spx-u)); }
.spx-readout.fine .value { font-size: calc(16 * var(--spx-u)); font-weight: 700; line-height: 1.2; }
```

```html
<div class="spx-readout"><span class="label">Altitude</span><span class="value">393.3<span class="unit">km</span></span></div>
<div class="spx-readout" data-status="caution"><span class="label">Cabin pressure</span><span class="value">13.20<span class="unit">psia</span></span></div>
<div class="spx-readout heading"><span class="label">Active phase</span><span class="value">Deorbit Coast</span></div>
```

### Gauge and level

- A value with limits that matter is a gauge. A share of something full is a level.
- `--share` is how far the value is from the minimum to the maximum, 0 to 1. `--at` is the same for a limit.
- Set `data-status` when the value passes a limit.

```css
.spx-gauge { position: relative; display: inline-grid; place-content: center; justify-items: center; width: calc(196 * var(--spx-u)); aspect-ratio: 1; padding-bottom: calc(5 * var(--spx-u)); }
.spx-gauge svg { position: absolute; inset: 0; width: 100%; fill: none; overflow: visible; }
.spx-gauge :is(circle, path) { stroke: var(--tone-line, var(--spx-color-fill)); stroke-width: 2.5; }
.spx-gauge circle { stroke-dasharray: 280 360; transform: rotate(130deg); }
.spx-gauge .track { stroke: color-mix(in srgb, var(--spx-color-line-soft) 55%, transparent); stroke-width: 2; }
.spx-gauge .end { stroke: var(--spx-color-line-soft); transform: rotate(140deg); }
.spx-gauge .label { line-height: 1.1; }
.spx-gauge .arc { stroke-width: 9; stroke-dasharray: calc(280 * var(--share)) 360; transition: stroke-dasharray var(--spx-motion-glide) var(--spx-motion-ease); }
.spx-gauge .needle { transform: rotate(calc(-140deg + 280deg * var(--share))); transition: transform var(--spx-motion-glide) var(--spx-motion-ease); }
.spx-gauge .limit { transform: rotate(calc(-140deg + 280deg * var(--at))); }
.spx-gauge .number { margin-block: calc(7.6 * var(--spx-u)) calc(13.8 * var(--spx-u)); font-size: calc(40 * var(--spx-u)); line-height: 1; }
.spx-gauge .unit { font-size: calc(24 * var(--spx-u)); font-weight: 700; line-height: 1.1; }
.spx-level { display: grid; grid-template-columns: 1fr auto; column-gap: calc(6 * var(--spx-u)); align-items: end; }
.spx-level .label { padding-bottom: calc(1 * var(--spx-u)); text-transform: none; letter-spacing: 0; }
.spx-level .number { grid-area: 1 / 2 / 3; min-width: calc(3ch + 0.85em); color: var(--tone, var(--spx-color-text)); font-size: calc(24 * var(--spx-u)); font-weight: 700; line-height: 1; }
.spx-level .track { height: calc(12 * var(--spx-u)); border-radius: calc(6 * var(--spx-u)); background: color-mix(in srgb, var(--spx-color-line-soft) 50%, transparent); overflow: hidden; }
.spx-level .track::before { content: ''; display: block; height: 100%; border-radius: inherit; background: var(--tone-line, var(--spx-color-fill)); transform: translateX(calc(var(--share) * 100% - 100%)); transition: transform var(--spx-motion-glide) var(--spx-motion-ease); }
```

```html
<div class="spx-gauge" style="--share: 0.74" role="meter" aria-label="Cabin pressure" aria-valuemin="0" aria-valuemax="20" aria-valuenow="14.7" aria-valuetext="14.70 psia">
  <svg viewBox="-98 -98 196 196" aria-hidden="true"><circle class="track" r="93.3" pathLength="360"/><circle class="arc" r="93.3" pathLength="360"/><path class="end" d="M0 -88.8V-97.8"/><path class="limit" style="--at: 0.85" d="M0 -88.8V-97.8"/><path class="needle" d="M0 -79.3V-97.8"/></svg>
  <span class="label">Pressure</span><span class="number">14.70</span><span class="unit">psia</span>
</div>
<div class="spx-level" style="--share: 0.27" data-status="caution"><span class="label">Battery 2 charge</span><span class="number">27%</span><div class="track" role="meter" aria-label="Battery 2 charge" aria-valuenow="27"></div></div>
```

### Panel

Rows that belong together, on a lighter ground. Dots lead from each condition to its answer.

```css
.spx-panel { display: grid; align-content: start; gap: calc(16 * var(--spx-u)); padding: calc(34 * var(--spx-u)) calc(28 * var(--spx-u)) calc(40 * var(--spx-u)) calc(32 * var(--spx-u)); background: var(--spx-color-surface); }
.spx-panel > h2 { --icon: 36; display: flex; align-items: center; gap: calc(8 * var(--spx-u)); margin-bottom: calc(-7 * var(--spx-u)); padding-bottom: calc(10 * var(--spx-u)); border-bottom: calc(2 * var(--spx-u)) solid var(--spx-color-line-strong); font-size: calc(24 * var(--spx-u)); font-weight: 700; line-height: 1.15; }
.spx-panel > h2 svg { color: var(--tone-line); }
.spx-row { display: flex; align-items: baseline; gap: calc(8 * var(--spx-u)); line-height: 1.17; }
.spx-row + .spx-row { margin-top: calc(16 * var(--spx-u)); }
.spx-row dt { color: var(--spx-color-text-soft); }
.spx-row::after { content: ''; order: 1; flex: 1 1 calc(40 * var(--spx-u)); border-bottom: calc(2 * var(--spx-u)) dotted var(--spx-color-line-soft); }
.spx-row dd { order: 2; color: var(--tone, var(--spx-color-text)); font-weight: 700; text-align: right; }
```

```html
<section class="spx-panel">
  <h2 data-status="caution"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M18.5 5.2A11.1 11.1 0 0 1 25.4 21.9M21.9 25.4A11.1 11.1 0 1 1 13.5 5.2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="butt" stroke-linejoin="round"/><circle cx="16" cy="16" r="2.7" fill="currentColor"/></svg>Crew Interrupt Conditions</h2>
  <dl>
    <div class="spx-row"><dt>30° sustained attitude error</dt><dd>FAR FIELD POINTING</dd></div>
    <div class="spx-row"><dt>600°/m attitude rate</dt><dd>FAR FIELD POINTING</dd></div>
  </dl>
</section>
```

### Button and command

A command to the craft takes two actions: a press on the screen, then a press on Execute. Give every screen with a command both keys.

1. A press on the button arms it. Nothing is sent.
2. The lamps over the keys light, and the edge of the button fills for 30 seconds.
3. Execute makes the button send `execute`. Your listener sends the command.

Cancel, a second press or 30 seconds without an answer lets it go.

Add the class `halt` in place of `command` to stop something that runs.

```css
.spx-button { --icon: 33; position: relative; display: inline-flex; align-items: center; justify-content: center; gap: calc(6 * var(--spx-u)); min-width: calc(64 * var(--spx-u)); min-height: calc(72 * var(--spx-u)); padding: calc(8 * var(--spx-u)) calc(28 * var(--spx-u)); border: calc(2 * var(--spx-u)) solid var(--spx-color-line); border-radius: calc(3 * var(--spx-u)); background: var(--spx-color-surface); transition: background-color var(--spx-motion-press) linear, transform var(--spx-motion-change) var(--spx-motion-ease); }
.spx .spx-button { font: 700 calc(16 * var(--spx-u)) / 1.2 var(--spx-font-family); text-transform: uppercase; letter-spacing: 0.02em; }
.spx-button:is(.command, .halt) { padding-inline: calc(23 * var(--spx-u)) calc(38 * var(--spx-u)); border-color: var(--spx-color-line-strong); }
.spx-button.halt { border-color: var(--spx-color-warning); }
.spx-button.halt svg { color: var(--spx-color-warning); }
.spx-button:hover { background: var(--spx-color-field); }
.spx-button:active { background: var(--spx-color-raised); transform: scale(0.98); transition-duration: var(--spx-motion-press); }
.spx-button:disabled { background: var(--spx-color-canvas); color: var(--spx-color-text-faint); cursor: not-allowed; }
.spx .spx-button[aria-pressed='true'] { border-color: var(--spx-color-text); background: var(--spx-color-text); color: var(--spx-color-text-invert); }
.spx-button:is(.command, .halt)[aria-pressed='true']::after { content: ''; position: absolute; inset: auto 0 0; height: calc(3 * var(--spx-u)); background: var(--spx-color-rate); transform-origin: left; animation: spx-wait 30s linear both; }
@keyframes spx-wait { from { transform: scaleX(0); } }
.spx-key { position: relative; display: inline-grid; place-items: center; width: calc(136 * var(--spx-u)); height: calc(124 * var(--spx-u)); padding-top: calc(14 * var(--spx-u)); border: 0; border-radius: calc(5 * var(--spx-u)); background: var(--spx-color-key); }
.spx .spx-key { color: var(--spx-color-legend); font: 600 calc(19 * var(--spx-u)) / 1.12 Barlow, sans-serif; text-transform: uppercase; letter-spacing: 0.04em; }
.spx-key::before { content: ''; position: absolute; top: calc(15 * var(--spx-u)); width: calc(34 * var(--spx-u)); height: calc(5 * var(--spx-u)); background: var(--spx-color-legend); opacity: 0.17; transition: opacity var(--spx-motion-change) linear; }
body:has(.spx-button:is(.command, .halt)[aria-pressed='true']) .spx-key::before { opacity: 1; }
```

```html
<button class="spx-button">Reset</button>
<button class="spx-button command" aria-pressed="false"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7H13.8V13.8H7Z" fill="currentColor" fill-rule="evenodd"/><path d="M18.2 7H25V13.8H18.2Z" fill="currentColor" fill-rule="evenodd"/><path d="M7 18.2H13.8V25H7Z" fill="currentColor" fill-rule="evenodd"/><path d="M18.2 18.2H25V25H18.2Z" fill="currentColor" fill-rule="evenodd"/><circle cx="16" cy="16" r="1.4" fill="currentColor"/></svg>Initiate suit leak check</button>
<button class="spx-key" data-action="cancel">Cancel</button><button class="spx-key" data-action="execute">Execute</button>
```

```js
let armed, timer;
const release = () => { clearTimeout(timer); armed?.setAttribute('aria-pressed', 'false'); armed = undefined; };
document.addEventListener('click', ({ target }) => {
  const command = target.closest('.spx-button:is(.command, .halt)');
  const key = target.closest('.spx-key');
  if (!command && !key) return;
  const waiting = armed;
  release();
  if (key?.dataset.action === 'execute') waiting?.dispatchEvent(new CustomEvent('execute', { bubbles: true }));
  if (command && command !== waiting) { armed = command; command.setAttribute('aria-pressed', 'true'); timer = setTimeout(release, 30000); }
});
```

### Alert

One thing that is wrong, and since when. Its glyph flashes until someone presses it. Then give it the class `seen`.

```css
.spx-alert { --icon: 26; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: calc(12 * var(--spx-u)); width: 100%; min-height: calc(64 * var(--spx-u)); padding: calc(8 * var(--spx-u)) calc(14 * var(--spx-u)); border: 0; border-left: calc(6 * var(--spx-u)) solid var(--tone-line); background: var(--spx-color-surface); text-align: left; }
.spx .spx-alert { font-weight: 700; line-height: 1.2; }
.spx-alert svg { color: var(--tone-line); animation: spx-flash var(--spx-motion-flash-slow) steps(1, end) infinite; }
.spx-alert time { color: var(--spx-color-text-soft); font-size: calc(16 * var(--spx-u)); font-weight: 400; }
.spx .spx-alert.seen { border-left-width: calc(2 * var(--spx-u)); background: none; font-weight: 400; }
.spx-alert.seen svg { animation: none; }
@keyframes spx-flash { 70% { opacity: 0; } }
```

```html
<button class="spx-alert" data-status="warning"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="20.1 5" stroke-dashoffset="-2"/><path d="M12.6 21.6L19.4 10.4M16.6 21.6L21 14.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="butt" stroke-linejoin="round"/></svg><span>Cabin temperature high</span><time>14:31:09</time></button>
<button class="spx-alert seen" data-status="caution"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="20.1 5" stroke-dashoffset="-2"/><path d="M16 9.8L21.4 19.4H10.6Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="butt" stroke-linejoin="round"/><circle cx="16" cy="16.4" r="1.3" fill="currentColor"/></svg><span>Loop A flow low</span><time>14:22:40</time></button>
```

### The package

These parts and the rest are finished as web components, with keyboard support, a globe, thirteen whole screens and a checker for agents:

```sh
npm install spacex-unofficial-design-system
```

The documentation is at https://spacexdesign.dev/. This file is from version 0.5.0.

## Do's and Don'ts

- While all is well, a screen is dark gray, white and nearly still.
- White is a healthy value, blue a rate, green an error inside its limit.
- Yellow asks for a look, red for action. Put a word or glyph beside each.
- Write `var(--spx-color-*)`, no hex.
- Write lengths as a number times `var(--spx-u)`.
- What you press is 64 display px, never under 60.
- The bar stays at the bottom, in the same order.
- A screen is dark. The page around it can be white.
- Move only what changes or arrives. Under reduced motion, nothing.
- Show the new number at once. Never count.
- Give every number its unit.
- Never ask "Are you sure?". A command takes two actions.
