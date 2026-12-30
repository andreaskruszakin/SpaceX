---
title: Tape
group: Values
order: 5
elements: spx-tape
related: gauge, readout, forward-view
---

A scale that runs past a number which stands still. The number says where you are, and how fast the scale runs says the rest.

## Use it for

- A value that covers a long way in a few minutes, and never turns round for long: speed and altitude during a launch.

## Use something else when

- The value stays between two limits. Use `spx-gauge`, which shows how far they are.
- The value hardly moves. A scale that stands still is decoration, so use `spx-readout`.

## Examples

### Speed and altitude

`step` is what one step of the scale is worth, and the scale has as many decimals as `step`. So has the number, unless `digits` gives it more.

```html
<spx-tape label="Velocity" value="1256" unit="m/s" step="100"></spx-tape>
<spx-tape label="Altitude" value="48.37" unit="km" step="1" digits="2"></spx-tape>
```

### On the ground

`min` is where the scale ends. Without it there are figures under zero, and nothing is lower than the launch pad.

```html
<spx-tape label="Altitude" value="0" unit="km" step="1" digits="2" min="0"></spx-tape>
```

## Right and wrong

```html right
<spx-tape label="Velocity" value="1256" unit="m/s" step="100"></spx-tape>
```

Choose a step the value passes every few seconds. In the photograph the rocket gains 100 m/s in about four.

```html wrong
<spx-tape label="Velocity" value="1256" unit="m/s" step="1"></spx-tape>
```

Twenty steps go by in a second, and nobody can read a scale that runs like that.

## Accessibility

The name, the value and the unit are read as one line. The scale is hidden from a screen reader, because it only repeats the number.

## Where it comes from

Both edges of the Forward View in [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg), a photograph of the crew of Crew-2 in training: 1256 between 1200 and 1300, and 48.37 between 47 and 49. One step is 60 px high with a dash half way, and the marks fade towards both ends and around the number.
