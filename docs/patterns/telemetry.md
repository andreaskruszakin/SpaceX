---
title: Show telemetry
order: 4
elements: qd-strip, qd-readout, qd-gauge, qd-level, qd-tray, qd-section
---

Numbers that change while people do something else. They stay where they are, keep their width and say when they have stopped arriving.

## Pick by what the number means

```text
What is the number?
├── It has limits that matter        → qd-gauge
├── A share of something full        → qd-level
├── A time                           → qd-clock
└── Otherwise                        → qd-readout
```

```html
<qd-gauge label="PPO2" value="3.04" unit="psia" max="5" caution-low="2.8" warning-low="2.4"></qd-gauge>
<div style="width: calc(360 * var(--qd-u))">
  <qd-level label="Battery 1 charge" value="98"></qd-level>
  <qd-level label="Battery 2 charge" value="27"></qd-level>
</div>
<qd-readout label="Altitude" value="393.3" unit="km"></qd-readout>
```

## The three to five that matter

They go in the strip across the top, in the same order on every screen.

```html
<qd-strip>
  <qd-readout size="heading" label="Active phase" value="Deorbit Coast"></qd-readout>
  <qd-readout slot="readouts" label="Altitude" value="393.3" unit="km"></qd-readout>
  <qd-readout slot="readouts" label="Inclination" value="51.62" unit="°"></qd-readout>
</qd-strip>
```

## When the link drops

The last number stays, goes faint and says that it is old. Never leave it standing as if it were live.

```html
<qd-readout label="Altitude" value="393.3" unit="km" stale></qd-readout>
<qd-signal label="ISS" down></qd-signal>
```

## Get it right

- A unit on every number, in `unit`.
- The same count of decimals for one quantity on every screen.
- Write a value four times a second at most. Nobody reads faster than that.
