---
title: Gauge
group: Values
order: 3
elements: spx-gauge
related: readout, level, tape, forward-view
---

A number on an arc that turns yellow at its caution limit and red at its warning limit.

## Use it for

- A live value with limits: a pressure, a temperature, a load.

## Use something else when

- The value has no limits worth drawing. Use `spx-readout`.
- The value is how much is left. Use `spx-level`.
- The value covers a long way, without limits. Use `spx-tape`.

## Examples

### Inside its limits, near one, past one

```html
<spx-gauge label="CO2" value="0.07" unit="mmHg" max="6" caution-high="3" warning-high="4"></spx-gauge>
<spx-gauge label="PPO2" value="2.69" unit="psia" max="5" caution-low="2.8" warning-low="2.4"></spx-gauge>
<spx-gauge label="Cabin temp" value="32.4" unit="°C" min="10" max="40" caution-high="27" warning-high="31" digits="1"></spx-gauge>
```

Each limit is a tick, then a cut in the arc once the value passes it.

<details>
<summary>What moves and what changes color</summary>

The arc is blue inside its limits. The number never changes color. A new value shows at once, and the needle glides to it.

</details>

### Small

```html
<spx-gauge look="small" label="Loop A" value="26.48" unit="°C" min="-5" max="45" caution-high="35" warning-high="40"></spx-gauge>
<spx-gauge look="small" label="Loop B" value="20.02" unit="°C" min="-5" max="45" caution-high="35" warning-high="40"></spx-gauge>
```

### In a well

```html
<spx-gauge look="well" label="Acceleration" unit="g" value="0.42" max="8" caution-high="5" warning-high="7"></spx-gauge>
```

### On the way to a target

`target` adds a green mark to aim for, and `target-name` names it.

```html
<spx-gauge look="well" label="Acceleration" unit="g" value="3.25" max="5" target="3.35" target-name="Stage 1 Peak"></spx-gauge>
```

### Without its arc

`bare` leaves only the needle.

```html
<spx-gauge look="small" bare label="Loop 1" value="57.31" unit="psi" max="70"></spx-gauge>
```

## Right and wrong

```html right
<spx-gauge label="Loop A" value="26.48" unit="°C" max="60" caution-high="45"></spx-gauge>
```

Set the limits. The gauge picks its color.

```html wrong
<spx-gauge label="Loop A" value="26.48" unit="°C" max="60" status="caution"></spx-gauge>
```

The gauge writes `status` itself, so the next value removes this color.

## Accessibility

A `meter` with its range. Its text says the value, the unit, whether it is in caution or warning, and the target with its name.

## Where it comes from

Eight gauges in `ui1`: four of 196 px and four of 135 px, all with an arc 9 px thick that covers 280°, from the lower left to the lower right. The acceleration dial in `discovery9` covers 230°.

In [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg) the same dial has a blue band 18.6 px wide up to 3.25 g, a green mark just past it, and the words Target and Stage 1 Peak. If its scale ends at 5 g, the mark stands at 3.35. The two loops in that photograph have a needle and no arc.

On the cabin temperature the ticks stand at 6, 18, 27 and 30 °C if its scale runs from 0 to 33. The other limits in our examples are placeholders.
