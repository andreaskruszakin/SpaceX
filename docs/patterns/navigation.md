---
title: Move between screens
order: 6
elements: qd-bar, qd-tab, qd-dock, qd-dock-item, qd-timeline
---

The same five places at the bottom of every screen, in the same order. People find them without looking.

## Between places

SpaceX put the bar at the bottom because the crew has to lift their arms to reach a display. It holds five places at most.

```html
<qd-bar value="orbit">
  <qd-tab value="orbit" icon="orbit" label="Orbit"></qd-tab>
  <qd-tab value="attitude" icon="attitude" label="Forward view"></qd-tab>
  <qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab>
  <qd-tab value="procedures" icon="procedures" label="Procedures"></qd-tab>
  <qd-tab value="settings" icon="settings" label="Settings"></qd-tab>
</qd-bar>
```

## Inside a place

A dock down the side for the sections of one place.

```html
<qd-dock value="air" label="Systems">
  <qd-dock-item value="overview" icon="overview" label="Overview"></qd-dock-item>
  <qd-dock-item value="air" icon="air" label="Air"></qd-dock-item>
  <qd-dock-item value="thermal" icon="thermal" label="Thermal"></qd-dock-item>
</qd-dock>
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
