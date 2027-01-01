---
title: Engines
group: Flight instruments
order: 4
elements: spx-engines
related: thrusters, forward-view, tape
---

The engines of a rocket from below. White runs, dark is off, red with a cross is lost.

## Use it for

- The corner of the Forward View on the way up.

## Use something else when

- You mean the small thrusters on the craft. Use `spx-thrusters`.

## Examples

### All nine, one lost, and after the cut

A Falcon 9 lost one [on 18 March 2020](https://spaceflightnow.com/2020/03/18/falcon-9-rocket-overcomes-engine-failure-to-deploy-starlink-satellites/) and still reached its orbit.

```html
<spx-engines firing="all"></spx-engines>
<spx-engines firing="all" out="3"></spx-engines>
<spx-engines></spx-engines>
```

<details>
<summary>The engine that stopped</summary>

One of nine stopped 2 minutes and 22 seconds after liftoff.

</details>

### Other stages

```html
<spx-engines stage="falcon-9-upper" firing="all"></spx-engines>
<spx-engines stage="super-heavy" firing="all" out="7 21"></spx-engines>
<spx-engines stage="starship" firing="4 5 6"></spx-engines>
```

## Right and wrong

```html right
<spx-engines firing="1 5 9"></spx-engines>
```

Three engines, as in a landing.

```html wrong
<spx-engines firing="9"></spx-engines>
```

This is engine 9 alone, the one in the middle.

## Accessibility

An image that says how many engines run out of how many, and which ones are out.

## Where it comes from

The element stands where the docking ring stands later in the flight. Nine white discs at the lower right of the Forward View in [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg), eight on a circle and one in the middle. No photograph shows an engine that stands still or is lost, or another stage, so those follow the rest. The numbers are ours.
