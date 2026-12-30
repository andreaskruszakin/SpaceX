---
title: Gauge
group: Values
order: 3
elements: spx-gauge
related: readout, level, forward-view
---

A number on an arc that runs from the lower left to the lower right, with a needle where it has got to. Give it limits and it colors itself: blue inside them, yellow at a caution, red at a warning. The number never changes color, and it never counts: on a new value it is right at once, while the needle glides there.

## Use it for

- A live value whose distance from its limits matters: pressures, temperatures, loads.

## Use something else when

- The value has no limits worth drawing. Use `spx-readout`.
- The value is how much is left. Use `spx-level`.

## Examples

### Inside its limits, near one, past one

```html
<spx-gauge label="CO2" value="0.07" unit="mmHg" max="6" caution-high="3" warning-high="4"></spx-gauge>
<spx-gauge label="PPO2" value="2.69" unit="psia" max="5" caution-low="2.8" warning-low="2.4"></spx-gauge>
<spx-gauge label="Cabin temp" value="32.4" unit="°C" min="10" max="40" caution-high="27" warning-high="31" digits="1"></spx-gauge>
```

Each limit is a tick on the way there and a cut in the arc once it has been passed, so the distance left is in view.

### Small

For a second row of values under the ones that matter most.

```html
<spx-gauge look="small" label="Loop A" value="26.48" unit="°C" min="-5" max="45" caution-high="35" warning-high="40"></spx-gauge>
<spx-gauge look="small" label="Loop B" value="20.02" unit="°C" min="-5" max="45" caution-high="35" warning-high="40"></spx-gauge>
```

### In a well

The filled dial that sits over the Forward View.

```html
<spx-gauge look="well" label="Acceleration" unit="g" value="0.42" max="8" caution-high="5" warning-high="7"></spx-gauge>
```

## Right and wrong

```html right
<spx-gauge label="Loop A" value="26.48" unit="°C" max="60" caution-high="45"></spx-gauge>
```

Set the limits and let the gauge pick its color.

```html wrong
<spx-gauge label="Loop A" value="26.48" unit="°C" max="60" status="caution"></spx-gauge>
```

`status` is written by the gauge from its limits, so this color is gone the next time the value changes.

## Accessibility

A `meter` with its range. Its text says the value, the unit and whether it is in caution or warning.

## Where it comes from

Eight gauges in `ui1`: four of 196 px and four of 135 px, all with an arc 9 px thick that covers 280°. The acceleration dial in `discovery9` covers 230°. On the cabin temperature the ticks stand at 6, 18, 27 and 30 °C if its scale runs from 0 to 33. The other limits in our examples are placeholders.
