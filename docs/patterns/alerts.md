---
title: Raise an alert
order: 2
elements: spx-gauge, spx-readout, spx-dock, spx-alert, spx-dialog
---

Show trouble in three places at once: on the value, on its section and in words.

## Color the value

A gauge with limits changes color by itself. On a readout, set `status`.

```html
<spx-gauge label="Cabin temp" value="32.4" unit="°C" min="10" max="40" caution-high="27" warning-high="31" digits="1"></spx-gauge>
<spx-readout label="Cabin pressure" value="14.00" unit="psia" status="caution"></spx-readout>
```

## Mark the section in the dock

```html
<spx-dock value="overview" label="Systems">
  <spx-dock-item value="overview" icon="overview" label="Overview"></spx-dock-item>
  <spx-dock-item value="air" icon="air" label="Air" status="warning"></spx-dock-item>
  <spx-dock-item value="power" icon="power" label="Power"></spx-dock-item>
</spx-dock>
```

## Name the system and what it does

Put the newest on top. An alert flashes until somebody presses it, then stays in the list.

```html
<div style="display: grid; gap: calc(var(--spx-space-tight) * var(--spx-u))">
  <spx-alert status="warning" time="14:31:09">Cabin temperature high</spx-alert>
  <spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>
</div>
```

## From the words to the part

An alert sends `click` on every press, also after somebody has seen it. Use it to show the part.

```js
alert.addEventListener('click', () => (schematic.value = 'supply'));
```

## Pick the color

Red needs action now, yellow needs a look soon. Every other value is white.

<details>
<summary>What orange is for</summary>

Orange marks one part that isn't where it should be, on a tile or in a drawing. Don't use it for an alert.

</details>

## Get it right

- Take the alert away when the cause is gone, and keep it in a log of your own.
- Open a `spx-dialog` only when the crew has to answer first. The other displays keep working.
