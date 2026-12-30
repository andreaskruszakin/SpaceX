---
title: Raise an alert
order: 2
elements: spx-gauge, spx-readout, spx-dock, spx-alert, spx-dialog
---

Trouble shows up in three places at once: on the value, on the section it belongs to, and in a line of words. Someone who is looking elsewhere finds one of them.

## On the value

Give a gauge its limits and it changes color by itself. For a readout, set `status`.

```html
<spx-gauge label="Cabin temp" value="32.4" unit="°C" min="10" max="40" caution-high="27" warning-high="31" digits="1"></spx-gauge>
<spx-readout label="Cabin pressure" value="14.00" unit="psia" status="caution"></spx-readout>
```

## On the way there

The dock marks the section, so a person on another page knows where to go.

```html
<spx-dock value="overview" label="Systems">
  <spx-dock-item value="overview" icon="overview" label="Overview"></spx-dock-item>
  <spx-dock-item value="air" icon="air" label="Air" status="warning"></spx-dock-item>
  <spx-dock-item value="power" icon="power" label="Power"></spx-dock-item>
</spx-dock>
```

## In words

The system, then what it is doing. The newest is on top. An alert flashes until someone presses it, then it stays in the list and stands still.

```html
<div style="display: grid; gap: calc(var(--spx-space-tight) * var(--spx-u))">
  <spx-alert status="warning" time="14:31:09">Cabin temperature high</spx-alert>
  <spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>
</div>
```

## From the words to the part

A press on an alert says that someone has seen it, and that press can show them where. Listen for `click`, which comes from an alert that was seen before as well.

```js
alert.addEventListener('click', () => (schematic.value = 'supply'));
```

## Get it right

- Red means act now and yellow means look soon. If neither is true, the value is white. Orange isn't for an alert: it marks one part that isn't where it should be, on a tile or in a drawing.
- Take the alert away when the cause is gone, and keep it in a log of your own.
- Open a `spx-dialog` only when the crew has to answer before going on. It covers its own display and leaves the others working.
