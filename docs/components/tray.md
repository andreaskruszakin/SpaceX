---
title: Tray
group: Screen
order: 6
elements: spx-tray
related: options, stepper, section
---

Controls for one thing, in a tray over the lower part of a screen.

## Use it for

- Settings under a picture: cabin lights, or the sound for one seat.

## Use something else when

- It only shows facts. Use `spx-panel`.
- It leads to other places. Use `spx-dock`.

## Examples

### Levels for one seat

`divided` draws a faint line between the levels.

```html
<spx-tray heading="Seat 2 audio" divided>
  <spx-stepper label="Ground" value="12" min="-30" max="12" unit="dB" signed can-transmit></spx-stepper>
  <spx-stepper label="Alerts" value="50" step="5"></spx-stepper>
</spx-tray>
```

### Opening and closing it

Set `hidden`. The tray rises in 260 ms and leaves in 140 ms.

```js
tray.hidden = !tray.hidden;
```

## Right and wrong

```html right
<spx-tray heading="Seat 2 audio"><spx-stepper label="Alerts" value="50"></spx-stepper></spx-tray>
```

Name what the controls change. When another seat is picked, change the heading too.

```html wrong
<spx-tray heading="Settings"><spx-stepper label="Alerts" value="50"></spx-stepper></spx-tray>
```

"Settings" doesn't say whose alerts get louder.

## Accessibility

The tray is a group named by its heading.

## Where it comes from

`discovery5`, `discovery6` and `discovery11` for audio, `discovery7` for lighting. The raised tab is 36 px high with sides that slant by as much.
