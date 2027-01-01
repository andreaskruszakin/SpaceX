---
title: Show telemetry
order: 4
elements: spx-strip, spx-readout, spx-gauge, spx-level, spx-tray, spx-section
---

Each number keeps its place and its width, and turns gray when it is old.

## Pick the element by the number

```text
What is the number?
├── It has limits that matter        → spx-gauge
├── A share of something full        → spx-level
├── A time                           → spx-clock
└── Otherwise                        → spx-readout
```

```html
<spx-gauge label="PPO2" value="3.04" unit="psia" max="5" caution-low="2.8" warning-low="2.4"></spx-gauge>
<div style="width: calc(360 * var(--spx-u))">
  <spx-level label="Battery 1 charge" value="98"></spx-level>
  <spx-level label="Battery 2 charge" value="27"></spx-level>
</div>
<spx-readout label="Altitude" value="393.3" unit="km"></spx-readout>
```

## Put the main three to five on top

Keep them in the same order on every screen.

```html
<spx-strip>
  <spx-readout size="heading" label="Active phase" value="Deorbit Coast"></spx-readout>
  <spx-readout slot="readouts" label="Altitude" value="393.3" unit="km"></spx-readout>
  <spx-readout slot="readouts" label="Inclination" value="51.62" unit="°"></spx-readout>
</spx-strip>
```

## Mark an old number

When the link drops, leave the last number there and set `stale`.

```html
<spx-readout label="Altitude" value="393.3" unit="km" stale></spx-readout>
<spx-signal label="ISS" down></spx-signal>
```

## Get it right

- Give every number its `unit`.
- Use the same count of decimals for one quantity on every screen.
- Write a value four times a second at most. Nobody reads faster.
