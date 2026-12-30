---
title: Seats
group: Cabin and keys
order: 1
elements: qd-seats, qd-seat
children: qd-seats > qd-seat 2-5
related: tray, stepper
---

The places in the cabin side by side, in the order they stand in the craft. One is picked, and the controls under it are about that one.

## Use it for

- Settings that belong to a person's place: their sound, their display.

## Use something else when

- The choice isn't a place in the cabin. Use `qd-options`.

## Examples

### Four seats and the loudspeakers

```html
<qd-seats label="Audio for" value="2">
  <qd-seat value="1" label="Seat 1"></qd-seat>
  <qd-seat value="2" label="Seat 2" occupant="Commander"></qd-seat>
  <qd-seat value="cabin" label="Cabin" kind="speakers"></qd-seat>
  <qd-seat value="3" label="Seat 3" occupant="Pilot"></qd-seat>
  <qd-seat value="4" label="Seat 4"></qd-seat>
</qd-seats>
```

## Right and wrong

```html right
<qd-seats value="2"><qd-seat value="2" label="Seat 2" occupant="Commander"></qd-seat><qd-seat value="3" label="Seat 3"></qd-seat></qd-seats>
```

```html wrong
<qd-seat value="2" label="Seat 2" occupant="Commander" selected></qd-seat>
```

A seat alone can't be picked, because the set is what keeps the choice.

## Accessibility

A group of buttons. The picked one is pressed, and its name includes who sits there.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from seat to seat |
| `Enter`, `Space` | Picks that seat |

## Where it comes from

`discovery5`, `discovery6` and `discovery11`: the picked seat stands on a glowing ring. The seat and the loudspeakers are our own drawings, set to the proportions in the photographs.
