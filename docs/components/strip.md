---
title: Strip
group: Screen
order: 2
elements: spx-strip
related: display, readout, clock
---

Telemetry across the top of a screen: the flight phase on the left, the numbers on the right.

## Use it for

- The phase, the clock and three to five numbers.

## Use something else when

- The number belongs to one panel. Put a `spx-readout` in that panel.
- You need places to go to. Use `spx-bar`, at the bottom.

## Examples

### Phase, clock and telemetry

```html
<spx-strip>
  <spx-button icon="menu" label="Show the timeline"></spx-button>
  <spx-readout size="heading" label="Active phase" value="Deorbit Coast"></spx-readout>
  <spx-clock label="Splashdown time" seconds="-5091" running></spx-clock>
  <spx-readout slot="readouts" label="Altitude" value="393.3" unit="km"></spx-readout>
  <spx-readout slot="readouts" label="Inclination" value="51.62" unit="°"></spx-readout>
</spx-strip>
```

## Right and wrong

```html right
<spx-strip><spx-readout slot="readouts" label="Altitude" value="393.3" unit="km"></spx-readout></spx-strip>
```

Numbers go in the `readouts` slot, which starts at the middle of the screen.

```html wrong
<spx-strip><spx-readout slot="right" label="Altitude" value="393.3" unit="km"></spx-readout></spx-strip>
```

There is no `right` slot, so nothing is drawn.

## Accessibility

The strip adds no role of its own. Each readout in it says its label, its value and its unit.

## Where it comes from

`discovery7`: 100 px high inside the frame, columns 205 px apart from x = 897, labels at 16 px over values at 40 px.
