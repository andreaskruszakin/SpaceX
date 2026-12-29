---
title: Tray
group: Screen
order: 6
elements: qd-tray
related: options, stepper, section
---

A tray over the lower part of a screen, with its name in a raised tab. Every control in it is about one thing.

## Use it for

- Settings with a picture above them: the light levels of the cabin, the sound for one seat.

## Use something else when

- The group holds facts and no controls. Use `qd-panel`.
- It is a set of places to go to. Use `qd-dock`.

## Examples

### Levels for one seat

`divided` gives every level a column of its own with a faint line between them.

```html
<qd-tray heading="Seat 2 audio" divided>
  <qd-stepper label="Ground" value="12" min="-30" max="12" unit="dB" signed can-transmit></qd-stepper>
  <qd-stepper label="Alerts" value="50" step="5"></qd-stepper>
</qd-tray>
```

## Right and wrong

```html right
<qd-tray heading="Seat 2 audio"><qd-stepper label="Alerts" value="50"></qd-stepper></qd-tray>
```

The heading names the thing the controls change. When the picked seat changes, so does the heading.

```html wrong
<qd-tray heading="Settings"><qd-stepper label="Alerts" value="50"></qd-stepper></qd-tray>
```

"Settings" doesn't say whose alerts get louder.

## Accessibility

The tray is a group named by its heading.

## Where it comes from

`discovery5`, `discovery6` and `discovery11` for audio, `discovery7` for lighting. The raised tab is 36 px high with sides that slant by as much.
