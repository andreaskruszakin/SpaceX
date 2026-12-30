---
title: Alert
group: Messages
order: 2
elements: qd-alert
related: section, status, dialog
---

One alert: what is wrong, since when, and whether the crew has seen it. Its glyph flashes until someone presses it. The words never flash, because flashing words can't be read.

## Use it for

- `warning`: act now.
- `caution`: look soon.
- `rate`: advice.

## Use something else when

- A value alone is off. Its gauge or readout already has the color. Add an alert when someone has to do something.
- The crew must answer before going on. Use `qd-dialog`.

## Examples

### New, and seen

```html
<qd-alert status="warning" time="14:31:09">Cabin temperature high</qd-alert>
<qd-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</qd-alert>
```

## Right and wrong

```html right
<qd-alert status="caution" time="14:22:40">Loop A flow low</qd-alert>
```

Name the system first, then what it is doing.

```html wrong
<qd-alert status="error" time="14:22:40">Oops! Something went wrong</qd-alert>
```

`error` is no status, and the words don't say what to look at.

## Accessibility

A button that says its level, its words and its time. After it is pressed it stays in the list and stops flashing. Under reduced motion the glyph stays lit.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from alert to alert |
| `Enter`, `Space` | Says that someone has seen it |

## Where it comes from

The heading "Alert activity" is in `discovery9`, with nothing under it. No frame shows an alert, so its shape is ours. The flash is 0.8 Hz, lit 70% of the time, from NASA-STD-3001 F.5.11.
