---
title: Dock and dock item
group: Navigation
order: 2
elements: spx-dock, spx-dock-item
children: spx-dock > spx-dock-item 2-9
related: bar, tray
---

The second level of places: a strip along the frame's lower edge, with a raised tray in the middle that has slanted sides. A glyph takes the color of the worst thing in its section.

## Use it for

- Sections inside one place: the nine systems of the vehicle, or audio, cabin and video.

## Use something else when

- The choice changes a setting. Use `spx-options`.
- The place is on every screen. Use `spx-bar`.

## Examples

### With a section that needs attention

```html
<spx-dock value="overview" label="Systems">
  <spx-dock-item value="overview" icon="overview" label="Overview"></spx-dock-item>
  <spx-dock-item value="air" icon="air" label="Air" status="warning"></spx-dock-item>
  <spx-dock-item value="power" icon="power" label="Power" status="caution"></spx-dock-item>
  <spx-dock-item value="thermal" icon="thermal" label="Thermal"></spx-dock-item>
</spx-dock>
```

## Right and wrong

```html right
<spx-dock value="air" label="Systems"><spx-dock-item value="air" icon="air" label="Air"></spx-dock-item><spx-dock-item value="comm" icon="comm" label="Comm"></spx-dock-item></spx-dock>
```

Nothing is wrong in a section, so its glyph has no color.

```html wrong
<spx-dock value="air" label="Systems"><spx-dock-item value="air" icon="air" label="Air" status="ok"></spx-dock-item><spx-dock-item value="comm" icon="comm" label="Comm"></spx-dock-item></spx-dock>
```

`ok` is no status. Leave it off while the section is fine.

## Accessibility

A navigation landmark. An item in trouble says its state after its name, for example "Air, warning".

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from section to section |
| `Enter`, `Space` | Opens that section |

## Where it comes from

Nine items in `ui1`, and three in `discovery5`, `discovery6` and `discovery7`. The strip is 18 px high and the tray 81. The tray's sides run 84 px across and 63 up, which is 37°. In `ui1` they measure about 35°, and ours blurred like the photograph reads 35 to 36°. The items stand 102 px apart, and a white line 94 px wide lies over the frame under the current one.
