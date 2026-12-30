---
title: Hand control
group: Controls
order: 4
elements: spx-hand-control
related: docking-camera, forward-view, thrusters, stepper
---

Flies the craft by hand. `translation` moves it and `rotation` turns it, and a cockpit has one of each, left and right. Every press is one short pulse of the thrusters, and nothing takes it back: a craft that moves keeps moving until a press the other way.

## Use it for

- Taking over from a craft that flies itself, close to where it is going.

## Use something else when

- Someone sets a level that stays where they put it. Use `spx-stepper`.
- The craft can do it alone. Give it a `spx-button` with `kind="command"`.

## Examples

### Both hands

The square pad moves and the round one turns, so a glance at the corner of the screen tells them apart.

```html
<spx-hand-control kind="translation"></spx-hand-control>
<spx-hand-control kind="rotation"></spx-hand-control>
```

### Large pulses

The middle changes how strong a pulse is. It turns yellow while pulses are large, because that is easy to forget.

```html
<spx-hand-control kind="translation" size="large"></spx-hand-control>
```

### Switched off

```html
<spx-hand-control kind="rotation" disabled></spx-hand-control>
```

### What it tells you

One `pulse` for each press, and one every 0.2 s while a finger stays down. How much speed that adds is up to the craft. The docking screen here takes 0.02 m/s or 6°/m for a small one, and five times as much for a large one.

```js
document.addEventListener('pulse', ({ detail: { axis, way, size } }) => craft.push(axis, way * (size === 'large' ? 0.1 : 0.02)));
```

## Right and wrong

```html right
<spx-hand-control kind="rotation" label="Rotation"></spx-hand-control>
```

```html wrong
<spx-hand-control kind="joystick" size="medium"></spx-hand-control>
```

There are two kinds and two sizes. A screen gives nothing back to a hand, so a pulse is the same however hard or long somebody presses, and what a stick would do has to be pressed again.

## Accessibility

A group with a name, and every part of it is a button that says what it does: "Move up", "Yaw left". The four arms are left out of the tab order, because the arrow keys do their job from anywhere in the pad. The middle is a button that says which pulses go out, "Small pulses" or "Large pulses".

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the middle, then to the two keys under the pad |
| `↑`, `↓` | Moves up or down. Pitches up or down |
| `←`, `→` | Moves left or right. Yaws left or right |
| `Page Up`, `Page Down` | Moves forward or back. Rolls right or left |
| `Enter`, `Space` | Presses the button that has the focus |

An arrow key held down keeps sending, like a finger.

## Where it comes from

SpaceX's [docking simulator for the web](https://iss-sim.spacex.com) has a square pad at the lower left and a round one at the lower right, with a switch between small and large pulses in the middle of each. We kept that arrangement and drew it in the shapes of the buttons on the displays. No photograph shows where the hand controls stand on the real screen. Doug Hurley, who flew Dragon by hand in 2020, said ["you've got to be very deliberate when you're putting in input"](https://www.rocketstem.org/2020/11/12/from-cell-phones-to-spacecraft-touchscreens-are-taking-over-ui/). That is why a press is one pulse of a fixed size.
