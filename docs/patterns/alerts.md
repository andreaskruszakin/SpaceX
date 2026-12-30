---
title: Raise an alert
order: 2
elements: qd-gauge, qd-readout, qd-dock, qd-alert, qd-dialog
---

Trouble shows up in three places at once: on the value, on the section it belongs to, and in a line of words. Someone who is looking elsewhere finds one of them.

## On the value

Give a gauge its limits and it changes color by itself. For a readout, set `status`.

```html
<qd-gauge label="Cabin temp" value="32.4" unit="°C" min="10" max="40" caution-high="27" warning-high="31" digits="1"></qd-gauge>
<qd-readout label="Cabin pressure" value="14.00" unit="psia" status="caution"></qd-readout>
```

## On the way there

The dock marks the section, so a person on another page knows where to go.

```html
<qd-dock value="overview" label="Systems">
  <qd-dock-item value="overview" icon="overview" label="Overview"></qd-dock-item>
  <qd-dock-item value="air" icon="air" label="Air" status="warning"></qd-dock-item>
  <qd-dock-item value="power" icon="power" label="Power"></qd-dock-item>
</qd-dock>
```

## In words

The system, then what it is doing. The newest is on top. An alert flashes until someone presses it, then it stays in the list and stands still.

```html
<div style="display: grid; gap: calc(var(--qd-space-tight) * var(--qd-u))">
  <qd-alert status="warning" time="14:31:09">Cabin temperature high</qd-alert>
  <qd-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</qd-alert>
</div>
```

## Get it right

- Red means act now and yellow means look soon. If neither is true, the value is white.
- Take the alert away when the cause is gone, and keep it in a log of your own.
- Open a `qd-dialog` only when the crew has to answer before going on. It covers its own display and leaves the others working.
