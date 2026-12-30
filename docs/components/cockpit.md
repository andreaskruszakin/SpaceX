---
title: Cockpit
group: Cabin and keys
order: 5
elements: spx-cockpit
related: display, keys, guard, handle, model
---

The front of the cabin in three dimensions, with your own displays and keys in the places they have in the capsule. They stay elements, so a finger, the keyboard and a screen reader work on them as on any page.

It needs the import of the vehicles, `spacex-unofficial-design-system/models`, and a box with a height.

```js
import 'spacex-unofficial-design-system/models';
```

## Use it for

- Showing what a screen is like where it is used, at the size and the angle a crew has it at.
- A whole console somebody can sit down at: three displays, and the keys that answer them.

## Use something else when

- People work with one screen all day. Put the `spx-display` on the page alone, where every pixel of it is theirs.
- The window is a phone. The camera goes to a display there too, but what is on it is too small for a finger.
- You want the craft from outside. Use `spx-model`.

## Examples

### Three displays and the keys under them

Each slot takes one element. The row of keys is 6200 display px wide, the same px the displays use.

```html
<div style="width: 100%; aspect-ratio: 16 / 10">
  <spx-cockpit>
    <spx-display slot="left" label="Attitude"><spx-forward-view pitch="4" yaw="-12" roll="3" style="margin-inline: auto"></spx-forward-view></spx-display>
    <spx-display slot="center" label="Cabin" floor></spx-display>
    <spx-display slot="right" label="Orbit"><spx-globe></spx-globe></spx-display>
    <div slot="keys" style="display: flex; justify-content: center; gap: calc(12 * var(--spx-u))">
      <spx-keys label="Answer" columns="2" lip="red" mark="Answer">
        <spx-key label="Cancel" icon="cancel" action="cancel"></spx-key>
        <spx-key label="Execute" icon="execute" action="execute"></spx-key>
      </spx-keys>
      <spx-keys label="Displays" columns="3" mark="Displays">
        <spx-key label="Display 1" icon="display-1" glyph-only lamp="blue"></spx-key>
        <spx-key label="Display 2" icon="display-2" glyph-only lamp="blue"></spx-key>
        <spx-key label="Display 3" icon="display-3" glyph-only lamp="blue"></spx-key>
      </spx-keys>
    </div>
  </spx-cockpit>
</div>
```

`look` says where the camera is, and a press changes it. Listen for `update` to follow, or cancel it to keep the camera where it is. The round buttons that go back and along a row are `::part(ways)`.

### From the side

`yaw` and `pitch` are how far you have moved round and up. A drag adds to them.

```html
<div style="width: 100%; aspect-ratio: 16 / 10">
  <spx-cockpit yaw="-24" pitch="6">
    <spx-display slot="left" label="Attitude"><spx-forward-view pitch="4" yaw="-12" roll="3" style="margin-inline: auto"></spx-forward-view></spx-display>
    <spx-display slot="center" label="Cabin" floor></spx-display>
    <spx-display slot="right" label="Orbit" asleep></spx-display>
  </spx-cockpit>
</div>
```

A display that is `asleep` gives no light, so the panel round it is darker.

## Right and wrong

```html right
<div style="width: 100%; aspect-ratio: 16 / 10"><spx-cockpit><spx-display slot="center" label="Orbit"><spx-globe></spx-globe></spx-display></spx-cockpit></div>
```

A place you leave empty is a dark opening.

```html wrong
<div style="width: 100%; aspect-ratio: 16 / 10"><spx-cockpit><spx-display label="Orbit"><spx-globe></spx-globe></spx-display></spx-cockpit></div>
```

Without `slot` the display has no place in the cabin and isn't drawn.

## Accessibility

A group named by `label`. From the whole cabin the three displays and three parts of the row of keys are buttons, "Go to the left display", and what is on them is `inert` until the camera is there. The focus goes with the camera: to the display, and on the way back to the button for it. Under reduced motion the camera is in its new place at once. Where there is no WebGL the cabin is a dark ground, and the displays and the keys are in the same places.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes round the places in the cabin. At the keys it goes along them, and the camera follows |
| `Enter`, `Space` | Goes to a place |
| `Escape` | Goes back to the whole cabin |

## Where it comes from

NASA's photographs `jsc2022e068616` and `jsc2022e068617` show the panel, the trays and the keys from the seats, and SpaceX's own photographs of the cabin show it from further back. [VEHICLES.md](../VEHICLES.md#the-cockpit) says which sizes are read off them and which are a guess.
