---
title: Strip
group: Screen
order: 2
elements: qd-strip
related: display, readout, clock
---

The telemetry strip across the top of a screen. Where the flight is sits on the left, and the numbers sit on the right, spread evenly.

## Use it for

- The phase, the clock and three to five numbers that hold for the whole screen.

## Use something else when

- A number belongs to one panel. Put a `qd-readout` in that panel.
- You need places to go to. They live at the bottom, in a `qd-bar`.

## Examples

### Phase, clock and telemetry

```html
<qd-strip>
  <qd-button icon="menu" label="Show the timeline"></qd-button>
  <qd-readout size="heading" label="Active phase" value="Deorbit Coast"></qd-readout>
  <qd-clock label="Splashdown time" seconds="-5091" running></qd-clock>
  <qd-readout slot="readouts" label="Altitude" value="393.3" unit="km"></qd-readout>
  <qd-readout slot="readouts" label="Inclination" value="51.62" unit="°"></qd-readout>
</qd-strip>
```

## Right and wrong

```html right
<qd-strip><qd-readout slot="readouts" label="Altitude" value="393.3" unit="km"></qd-readout></qd-strip>
```

Telemetry goes in the `readouts` slot, which starts at the middle of the screen.

```html wrong
<qd-strip><qd-readout slot="right" label="Altitude" value="393.3" unit="km"></qd-readout></qd-strip>
```

There is no `right` slot, so this readout is never drawn.

## Accessibility

The strip adds no role of its own. Each readout in it says its label, its value and its unit.

## Where it comes from

`discovery7`: 100 px high inside the frame, columns 205 px apart from x = 897, labels at 16 px over values at 40 px.
