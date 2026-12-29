---
title: Display
group: Screen
order: 1
elements: qd-display
related: strip, bar, dialog
---

One whole screen: the 16 to 9 ground, the frame with two cut corners, and a place for the strip on top and the bar below. Everything inside is sized in display px, so the screen scales like a picture.

## Use it for

- A full flight screen at any width, from a wall to a card in an article.
- The boundary of a dialog. A `qd-dialog` inside a display covers that display and nothing else.

## Use something else when

- You want one component on an ordinary page. Put the page in `class="qd"` and use the component alone.
- The screen has to reflow on a phone. A display never reflows; at 390 px wide its text is 4 px high.

## Examples

### A screen with a strip and a bar

```html
<qd-display label="Orbit">
  <qd-strip slot="top">
    <qd-readout size="heading" label="Active phase" value="Deorbit Coast"></qd-readout>
    <qd-readout slot="readouts" label="Altitude" value="393.3" unit="km"></qd-readout>
  </qd-strip>
  <qd-bar slot="bar" value="orbit">
    <qd-tab value="orbit" icon="orbit" label="Orbit"></qd-tab>
    <qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab>
  </qd-bar>
</qd-display>
```

### With light on the floor

`floor` lights the foot of the ground, for a cabin or a craft that stands on it.

```html
<qd-display label="Cabin" floor></qd-display>
```

### Asleep

A dark screen still answers. One tap anywhere wakes it.

```html
<qd-display label="Display 3" asleep></qd-display>
```

## Right and wrong

```html right
<qd-display label="Orbit"><qd-globe></qd-globe></qd-display>
```

Name the screen. Three screens side by side sound the same without it.

```html wrong
<qd-display title="Orbit"><qd-globe></qd-globe></qd-display>
```

`title` is a tooltip, and the display has no such attribute.

## Accessibility

The display is a region named by `label`. A sleeping display is one button that says how to wake it.

## Where it comes from

The frame line, the 28 px corner, the 100 px strip and the 72 px bar were measured in `discovery4`, `discovery6` and `discovery7`. Only the lower corners are cut. "Tap a disabled display to bring it out of sleep" is written on the cabin screen in the same frame.
