---
title: Move between screens
order: 6
elements: spx-bar, spx-tab, spx-dock, spx-dock-item, spx-timeline
---

The same five places at the bottom of every screen, in the same order. People find them without looking.

## Between places

SpaceX put the bar at the bottom because the crew has to lift their arms to reach a display. It holds five places at most.

```html
<spx-bar value="orbit">
  <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
  <spx-tab value="attitude" icon="attitude" label="Forward view"></spx-tab>
  <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
  <spx-tab value="procedures" icon="procedures" label="Procedures"></spx-tab>
  <spx-tab value="settings" icon="settings" label="Settings"></spx-tab>
</spx-bar>
```

## Inside a place

A dock down the side for the sections of one place.

```html
<spx-dock value="air" label="Systems">
  <spx-dock-item value="overview" icon="overview" label="Overview"></spx-dock-item>
  <spx-dock-item value="air" icon="air" label="Air"></spx-dock-item>
  <spx-dock-item value="thermal" icon="thermal" label="Thermal"></spx-dock-item>
</spx-dock>
```

## Change the screen yourself

Both send `update` before they move. Cancel it when there is something to finish first.

```js
bar.addEventListener('update', (event) => {
  if (unsaved) event.preventDefault();
  else show(event.detail.value);
});
```

## Get it right

- Never hide a place that doesn't apply right now. An empty place that says why is easier to learn than one that comes and goes.
- With three displays, each has its own bar, because each person moves on their own.
