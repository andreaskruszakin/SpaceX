---
title: Level
group: Values
order: 4
elements: spx-level
related: gauge, readout
---

How full something is, as a bar and a percentage.

## Use it for

- Charge, propellant and other stores, from 0 to 100%.

## Use something else when

- Too much is a problem too. Use `spx-gauge`.
- It is how far a phase has got. Use `progress` on `spx-phase`.

## Examples

### Full, low and nearly out

Below 30% a level turns yellow, and below 15% red. You can set other limits.

```html
<spx-level label="Battery 1 charge" value="98"></spx-level>
<spx-level label="Battery 2 charge" value="27"></spx-level>
<spx-level label="Battery 3 charge" value="9"></spx-level>
```

### With one decimal

Bars with the same `digits` end at the same place.

```html
<spx-level label="Fuel" value="99.7" digits="1"></spx-level>
<spx-level label="Oxidizer" value="8.4" digits="1"></spx-level>
```

## Right and wrong

```html right
<spx-level label="Battery 1 charge" value="98"></spx-level>
```

```html wrong
<spx-level label="Battery 1 charge" value="0.98"></spx-level>
```

`value` runs from 0 to 100, so this battery reads as empty.

## Accessibility

A `meter` from 0 to 100, named by its label. Below a limit it is read as "27%, caution" or "9%, warning".

## Where it comes from

Five bars in `ui1`: 12 px thick and 222 px long, with the value in 24 px beside them. The two limits are ours.
