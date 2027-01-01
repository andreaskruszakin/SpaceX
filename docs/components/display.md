---
title: Display
group: Screen
order: 1
elements: spx-display
related: strip, bar, dialog
---

One whole flight screen at 16 to 9. Everything on it scales together, like a picture.

## Use it for

- A full flight screen, or the area that a `spx-dialog` covers.

## Use something else when

- You want one component on an ordinary page. Put the page in `class="spx"`.
- It has to reflow on a phone. At 390 px wide its text is 4 px high.

## Examples

### A screen with a strip and a bar

```html
<spx-display label="Orbit">
  <spx-strip slot="top">
    <spx-readout size="heading" label="Active phase" value="Deorbit Coast"></spx-readout>
    <spx-readout slot="readouts" label="Altitude" value="393.3" unit="km"></spx-readout>
  </spx-strip>
  <spx-bar slot="bar" value="orbit">
    <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
    <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
  </spx-bar>
</spx-display>
```

Add `enter` and the instruments come up from empty once, in 600 ms.

### With light on the floor

Set `floor` under a cabin or a craft.

```html
<spx-display label="Cabin" floor></spx-display>
```

### Asleep

One tap anywhere wakes it.

```html
<spx-display label="Display 3" asleep></spx-display>
```

## Right and wrong

```html right
<spx-display label="Orbit"><spx-globe></spx-globe></spx-display>
```

`label` tells a screen reader which screen this is.

```html wrong
<spx-display title="Orbit"><spx-globe></spx-globe></spx-display>
```

`title` makes a tooltip, and the screen has no name.

## Accessibility

The display is a region named by `label`. A sleeping display is one button that says how to wake it.

## Where it comes from

The ground is 16 to 9, with the strip on top and the bar below. The frame line, the 28 px corner, the 100 px strip and the 72 px bar were measured in `discovery4`, `discovery6` and `discovery7`. Only the lower corners are cut. "Tap a disabled display to bring it out of sleep" is written on the cabin screen in the same frame.
