---
title: Thrusters
group: Flight instruments
order: 3
elements: spx-thrusters
related: forward-view, hand-control, engines
---

Which thrusters are firing, seen from the front. The four in front and the middle one of each pod push the craft along, and light up inside a ring. The two beside it turn the craft, and their gas shows which way it goes.

## Use it for

- The corner of the Forward View, driven by the same telemetry as the attitude.

## Use something else when

- The question is how much propellant is left. Use `spx-level`.
- You mean the engines of the rocket. Use `spx-engines`.

## Examples

### Quiet, moving and rolling

```html
<spx-thrusters></spx-thrusters>
<spx-thrusters firing="b2 d2"></spx-thrusters>
<spx-thrusters firing="a1 b3 c1 d3"></spx-thrusters>
```

### Some switched off

Near a station the four in front stay off, so no gas goes that way. A thruster that is switched off never shows as firing.

```html
<spx-thrusters off="f1 f2 f3 f4" firing="c3"></spx-thrusters>
```

### On the way up

On its rocket the craft doesn't steer itself, so all of them are off. The eight white dots are the escape engines, two on each pod. They are ready from the pad to orbit, and `escape="firing"` shows them at work.

```html
<spx-thrusters off="all" escape="ready"></spx-thrusters>
<spx-thrusters off="all" escape="firing"></spx-thrusters>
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

An image that names the thrusters that are firing, or says they are quiet, then the ones that are switched off, and whether the escape engines are ready or firing.

## Where it comes from

Upper right of the Forward View in `discovery9`: sixteen dots, the number of Draco thrusters on the craft. Mielke's film of a docking shows them close: a ring round the middle one of each pod, gas that leaves the other two along the hull, and four pale tiles with a minus in front. We read those as switched off, because the craft is 19.82 m from the station there. In [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg), during a launch, all sixteen have that tile and eight dots on the pods are white. Dragon has eight SuperDraco escape engines in four pairs, so we read the dots as those. The names and `firing` are ours.
