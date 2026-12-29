---
title: Level
group: Values
order: 4
elements: qd-level
related: gauge, readout
---

How full something is, as a bar with its value at the end.

## Use it for

- Charge, propellant and other stores, from 0 to 100%.

## Use something else when

- Both too much and too little are a problem. Use `qd-gauge`.
- It is how far a phase has got. Use `progress` on `qd-phase`.

## Examples

### Full, low and nearly out

Below 30% a level turns yellow and below 15% red, unless you set other limits.

```html
<qd-level label="Battery 1 charge" value="98"></qd-level>
<qd-level label="Battery 2 charge" value="27"></qd-level>
<qd-level label="Battery 3 charge" value="9"></qd-level>
```

## Right and wrong

```html right
<qd-level label="Battery 1 charge" value="98"></qd-level>
```

```html wrong
<qd-level label="Battery 1 charge" value="0.98"></qd-level>
```

`value` runs from 0 to 100, so this battery reads as empty and turns red.

## Accessibility

A `meter` from 0 to 100, named by its label. Below a limit it is read as "27%, caution" or "9%, warning".

## Where it comes from

Four battery bars in `ui1`. The two limits are ours.
