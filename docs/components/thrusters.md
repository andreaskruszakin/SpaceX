---
title: Thrusters
group: Flight instruments
order: 3
elements: spx-thrusters
related: forward-view
---

Which thrusters are firing, seen from the front. A quiet one is a dim dot, a firing one is white with a halo.

## Use it for

- The corner of the Forward View, driven by the same telemetry as the attitude.

## Use something else when

- The question is how much propellant is left. Use `spx-level`.

## Examples

### Quiet, and turning right

```html
<spx-thrusters></spx-thrusters>
<spx-thrusters firing="a1 a2 c1 c2"></spx-thrusters>
```

## Right and wrong

```html right
<spx-thrusters firing="f1 b2"></spx-thrusters>
```

Names are `f1` to `f4` in front and `a1` to `d3` round the pods, with a space between them.

```html wrong
<spx-thrusters firing="1,2,3"></spx-thrusters>
```

No thruster is called "1,2,3", so every dot stays dim.

## Accessibility

An image that names the thrusters that are firing, or says they are quiet.

## Where it comes from

Upper right of the Forward View in `discovery9`: sixteen dots, the number of Draco thrusters on the craft. The names are ours.
