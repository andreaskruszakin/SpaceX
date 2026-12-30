---
title: Stepper
group: Controls
order: 3
elements: spx-stepper
related: options, tray, seat
---

A level with a minus and a plus under it. The number moves one step per press and keeps moving while the finger stays down.

## Use it for

- A level someone sets by ear or by eye: volume, brightness, a trim in dB.

## Use something else when

- There are two to six fixed levels. Use `spx-options`.
- Someone only reads it. Set `readonly`, or use `spx-readout`.

## Examples

### A radio with a transmit button, and a plain level

```html
<spx-stepper label="Ground" value="12" min="-30" max="12" unit="dB" signed can-transmit transmitting></spx-stepper>
<spx-stepper label="Alerts" value="50" step="5"></spx-stepper>
<spx-stepper label="Main" value="100" readonly></spx-stepper>
```

## Right and wrong

```html right
<spx-stepper label="Intercom" value="9" min="-30" max="12" unit="dB" signed></spx-stepper>
```

`signed` shows +9dB, for a value around a middle.

```html wrong
<input type="range" min="-30" max="12" value="9">
```

A slider needs a finger that can stop on the spot. A pressurized glove can't.

## Accessibility

A `spinbutton`. Arrow keys move one step, Page Up and Page Down move ten, Home and End go to the limits. The two buttons are left out of the tab order because the number does the same job.

An app can keep the value itself: cancel `update` and set `value` once the craft has answered. While the finger stays down, the next step waits for that answer.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the number |
| `↑`, `→` | One step up |
| `↓`, `←` | One step down |
| `Page Up`, `Page Down` | Ten steps up or down |
| `Home`, `End` | To the lowest or the highest value |

## Where it comes from

`discovery6` and `discovery11`: 72 px numbers over buttons 71 px square, 10 px apart. Each level is a column 258 px wide. The microphone's button keeps its place while it is missing, so the two others don't move. Holding to repeat is ours.
