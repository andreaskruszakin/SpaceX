---
title: Dock and dock item
group: Navigation
order: 2
elements: qd-dock, qd-dock-item
children: qd-dock > qd-dock-item 2-9
related: bar, tray
---

The second level of places: a strip along the frame's lower edge, with a raised tray in the middle that has slanted sides. A glyph takes the color of the worst thing in its section.

## Use it for

- Sections inside one place: the nine systems of the vehicle, or audio, cabin and video.

## Use something else when

- The choice changes a setting. Use `qd-options`.
- The place is on every screen. Use `qd-bar`.

## Examples

### With a section that needs attention

```html
<qd-dock value="overview" label="Systems">
  <qd-dock-item value="overview" icon="overview" label="Overview"></qd-dock-item>
  <qd-dock-item value="air" icon="air" label="Air" status="warning"></qd-dock-item>
  <qd-dock-item value="power" icon="power" label="Power" status="caution"></qd-dock-item>
  <qd-dock-item value="thermal" icon="thermal" label="Thermal"></qd-dock-item>
</qd-dock>
```

## Right and wrong

```html right
<qd-dock value="air" label="Systems"><qd-dock-item value="air" icon="air" label="Air"></qd-dock-item><qd-dock-item value="comm" icon="comm" label="Comm"></qd-dock-item></qd-dock>
```

Nothing is wrong in a section, so its glyph has no color.

```html wrong
<qd-dock value="air" label="Systems"><qd-dock-item value="air" icon="air" label="Air" status="ok"></qd-dock-item><qd-dock-item value="comm" icon="comm" label="Comm"></qd-dock-item></qd-dock>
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

Nine items in `ui1`, and three in `discovery5`, `discovery6` and `discovery7`. The strip is 18 px high and the tray 81, the items stand 102 px apart, and a white line 94 px wide lies over the frame under the current one.
