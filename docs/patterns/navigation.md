---
title: Move between screens
order: 6
elements: spx-bar, spx-tab, spx-dock, spx-dock-item, spx-timeline
---

Keep the same places at the bottom of every screen, in the same order.

## Put up to five places in the bar

```html
<spx-bar value="orbit">
  <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
  <spx-tab value="attitude" icon="attitude" label="Forward view"></spx-tab>
  <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
  <spx-tab value="procedures" icon="procedures" label="Procedures"></spx-tab>
  <spx-tab value="settings" icon="settings" label="Settings"></spx-tab>
</spx-bar>
```

<details>
<summary>Why the bar is at the bottom</summary>

The crew has to lift their arms to reach a display. SpaceX put the main navigation at the bottom [for that reason](../EVIDENCE.md#what-spacex-has-said).

</details>

## Put the sections of a place in a dock

```html
<spx-dock value="air" label="Systems">
  <spx-dock-item value="overview" icon="overview" label="Overview"></spx-dock-item>
  <spx-dock-item value="air" icon="air" label="Air"></spx-dock-item>
  <spx-dock-item value="thermal" icon="thermal" label="Thermal"></spx-dock-item>
</spx-dock>
```

## Change the screen yourself

The bar and the dock send `update` before they move. Cancel it when there is something to finish first.

```js
bar.addEventListener('update', (event) => {
  if (unsaved) event.preventDefault();
  else show(event.detail.value);
});
```

## Give each display its own bar

Each person in the crew moves between screens on their own.

## Keep a place that is empty

Say on its screen why it doesn't apply right now.
