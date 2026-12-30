---
title: Alert
group: Messages
order: 2
elements: spx-alert
related: section, status, dialog
---

One alert: what is wrong, since when, and whether the crew has seen it. Its glyph flashes until someone presses it. The words never flash, because flashing words can't be read.

## Use it for

- `warning`: act now.
- `caution`: look soon.
- `rate`: advice.

## Use something else when

- A value alone is off. Its gauge or readout already has the color. Add an alert when someone has to do something.
- The crew must answer before going on. Use `spx-dialog`.

## Examples

### New, and seen

```html
<spx-alert status="warning" time="14:31:09">Cabin temperature high</spx-alert>
<spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>
```

### Taking one away

Set `hidden`. The alert fades out in 140 ms, and comes back the same way when you unset it.

```js
alert.hidden = true;
```

## Right and wrong

```html right
<spx-alert status="caution" time="14:22:40">Loop A flow low</spx-alert>
```

Name the system first, then what it is doing.

```html wrong
<spx-alert status="error" time="14:22:40">Oops! Something went wrong</spx-alert>
```

`error` is no status, and the words don't say what to look at.

## Accessibility

A button that says its level, its words, its time and whether it was seen. After it is pressed it stays in the list and stops flashing, and a press still reaches a page that [shows the part it is about](../patterns/alerts.md#from-the-words-to-the-part). Under reduced motion the glyph stays lit.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from alert to alert |
| `Enter`, `Space` | Says that someone has seen it |

## Where it comes from

The heading "Alert activity" is in `discovery9`, with nothing under it. No frame shows an alert, so its shape is ours. The flash is 0.8 Hz, lit 70% of the time, from NASA-STD-3001 F.5.11.
