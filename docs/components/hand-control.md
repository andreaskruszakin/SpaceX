---
title: Hand control
group: Controls
order: 4
elements: spx-hand-control
related: docking-camera, forward-view, thrusters, stepper
---

Flies the craft by hand. One pad moves it and the other turns it.

## Use it for

- Taking over by hand, close to where the craft is going.

## Use something else when

- It sets a level that stays where it is. Use `spx-stepper`.
- The craft can do it alone. Use `spx-button` with `kind="command"`.

## Examples

### Both hands

Every press is one short pulse. The craft keeps moving until a press the other way.

```html
<spx-hand-control kind="translation"></spx-hand-control>
<spx-hand-control kind="rotation"></spx-hand-control>
```

### Large pulses

The middle switches between small and large pulses. It is yellow while they are large.

```html
<spx-hand-control kind="translation" size="large"></spx-hand-control>
```

### Switched off

```html
<spx-hand-control kind="rotation" disabled></spx-hand-control>
```

### Listen for the pulses

There is one `pulse` for each press, and one every 0.2 s while a finger stays down. Your app decides what each one adds.

On the docking screen it is:

| Pulse | Moving | Turning |
| --- | --- | --- |
| `small` | 0.02 m/s | 6°/m |
| `large` | 0.1 m/s | 30°/m |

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

The kinds are `translation` and `rotation`. The sizes are `small` and `large`.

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

SpaceX's [docking simulator for the web](https://iss-sim.spacex.com) has a square pad at the lower left and a round one at the lower right, with a switch between small and large pulses in the middle of each. The two shapes tell the pads apart at a glance. We kept that arrangement and drew it in the shapes of the buttons on the displays. No photograph shows where the hand controls stand on the real screen. Doug Hurley, who flew Dragon by hand in 2020, said ["you've got to be very deliberate when you're putting in input"](https://www.rocketstem.org/2020/11/12/from-cell-phones-to-spacecraft-touchscreens-are-taking-over-ui/). A flat screen gives nothing back to a hand, so a pulse has one size however hard somebody presses.
