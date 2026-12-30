---
title: Tray
group: Screen
order: 6
elements: spx-tray
related: options, stepper, section
---

A tray over the lower part of a screen, with its name in a raised tab. Every control in it is about one thing.

## Use it for

- Settings with a picture above them: the light levels of the cabin, the sound for one seat.

## Use something else when

- The group holds facts and no controls. Use `spx-panel`.
- It is a set of places to go to. Use `spx-dock`.

## Examples

### Levels for one seat

`divided` gives every level a column of its own with a faint line between them.

```html
<spx-tray heading="Seat 2 audio" divided>
  <spx-stepper label="Ground" value="12" min="-30" max="12" unit="dB" signed can-transmit></spx-stepper>
  <spx-stepper label="Alerts" value="50" step="5"></spx-stepper>
</spx-tray>
```

### Opening and closing it

Set `hidden`. The tray rises into place in 260 ms and leaves in 140 ms.

```js
tray.hidden = !tray.hidden;
```

## Right and wrong

```html right
<spx-tray heading="Seat 2 audio"><spx-stepper label="Alerts" value="50"></spx-stepper></spx-tray>
```

The heading names the thing the controls change. When the picked seat changes, so does the heading.

```html wrong
<spx-tray heading="Settings"><spx-stepper label="Alerts" value="50"></spx-stepper></spx-tray>
```

"Settings" doesn't say whose alerts get louder.

## Accessibility

The tray is a group named by its heading.

## Where it comes from

`discovery5`, `discovery6` and `discovery11` for audio, `discovery7` for lighting. The raised tab is 36 px high with sides that slant by as much.
