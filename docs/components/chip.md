---
title: Chip
group: Screen
order: 7
elements: spx-chip
related: forward-view, readout
---

A setting shown on top of a picture, on a dark ground of its own so it reads over anything.

## Use it for

- The mode, frame or camera of the view under it.

## Use something else when

- The value sits on the plain ground of a screen. Use `spx-readout`.
- Someone can press it. Use `spx-button`.

## Examples

### With and without a label

```html
<spx-chip label="Frame">LVLH</spx-chip>
<spx-chip label="Camera">Virtual</spx-chip>
<spx-chip>Local Pitch Mode</spx-chip>
```

## Right and wrong

```html right
<spx-chip label="Frame">LVLH</spx-chip>
```

```html wrong
<spx-chip status="warning">Attitude rate high</spx-chip>
```

A chip has no states. Something wrong is a `spx-alert`.

## Accessibility

The label and the value are read as one line of text.

## Where it comes from

The three chips of the Forward View in `discovery9`: 178 px wide, an 11 px label over a 16 px value.
