---
title: Seats
group: Cabin and keys
order: 1
elements: spx-seats, spx-seat
children: spx-seats > spx-seat 2-5
related: tray, stepper, model
---

The places in the cabin side by side, in the order they stand in the craft. One is picked, and the controls under it are about that one.

## Use it for

- Settings that belong to a person's place: their sound, their display.

## Use something else when

- The choice isn't a place in the cabin. Use `spx-options`.

## Examples

### Four seats and the loudspeakers

```html
<spx-seats label="Audio for" value="2">
  <spx-seat value="1" label="Seat 1"></spx-seat>
  <spx-seat value="2" label="Seat 2" occupant="Commander"></spx-seat>
  <spx-seat value="cabin" label="Cabin" kind="speakers"></spx-seat>
  <spx-seat value="3" label="Seat 3" occupant="Pilot"></spx-seat>
  <spx-seat value="4" label="Seat 4"></spx-seat>
</spx-seats>
```

### With the models loaded

A page that also loads the [vehicle models](model.md) gets the seats in three dimensions, in the same place and at the same size. The one that is picked turns a little toward you. Nothing in the markup changes.

```js
import 'spacex-unofficial-design-system';
import 'spacex-unofficial-design-system/models';
```

## Right and wrong

```html right
<spx-seats value="2"><spx-seat value="2" label="Seat 2" occupant="Commander"></spx-seat><spx-seat value="3" label="Seat 3"></spx-seat></spx-seats>
```

```html wrong
<spx-seat value="2" label="Seat 2" occupant="Commander" selected></spx-seat>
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

`discovery5`, `discovery6` and `discovery11`: the picked seat stands on a glowing ring. The seat and the loudspeakers are our own drawings, set to the proportions and the light in the photographs. The seat in three dimensions follows the drawing, and [VEHICLES.md](../VEHICLES.md#the-seat) says what it was compared with.
