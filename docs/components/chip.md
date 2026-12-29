---
title: Chip
group: Screen
order: 7
elements: qd-chip
related: forward-view, readout
---

A setting shown on top of a picture, on a dark ground of its own so it reads over anything.

## Use it for

- The mode, frame or camera of the view under it.

## Use something else when

- The value sits on the plain ground of a screen. Use `qd-readout`.
- Someone can press it. Use `qd-button`.

## Examples

### With and without a label

```html
<qd-chip label="Frame">LVLH</qd-chip>
<qd-chip label="Camera">Virtual</qd-chip>
<qd-chip>Local Pitch Mode</qd-chip>
```

## Right and wrong

```html right
<qd-chip label="Frame">LVLH</qd-chip>
```

```html wrong
<qd-chip status="warning">Attitude rate high</qd-chip>
```

A chip has no states. Something wrong is a `qd-alert`.

## Accessibility

The label and the value are read as one line of text.

## Where it comes from

The three chips of the Forward View in `discovery9`: 178 px wide, an 11 px label over a 16 px value.
