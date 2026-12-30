---
title: Bar and tab
group: Navigation
order: 1
elements: qd-bar, qd-tab
children: qd-bar > qd-tab 1-5
related: dock, signal, readout
---

The bar along the bottom of a screen: where you can go, what the craft is doing, what it will do next, and who can hear you.

## Use it for

- The five places of the system, on every screen, always in the same order.

## Use something else when

- You need sections inside one place. Use `qd-dock`.
- You need the order of the flight. Use `qd-timeline`.

## Examples

### With the craft's state and links

```html
<qd-bar value="orbit">
  <qd-tab value="orbit" icon="orbit" label="Orbit"></qd-tab>
  <qd-tab value="attitude" icon="attitude" label="Forward view"></qd-tab>
  <qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab>
  <qd-tab value="procedures" icon="procedures" label="Procedures"></qd-tab>
  <qd-tab value="settings" icon="settings" label="Settings"></qd-tab>
  <qd-readout slot="state" size="fine" align="end" label="Current state" value="Far Field Pointing Deorbit"></qd-readout>
  <qd-readout slot="mode" size="fine" label="Pointing mode" value="Sun + GEO"></qd-readout>
  <qd-signal slot="links" label="SPX"><qd-pass label="GND" seconds="387" left="0.96"></qd-pass></qd-signal>
  <span slot="clock">79/14:23:55Z</span>
</qd-bar>
```

### Before the craft changes state by itself

`next` lights up the middle of the bar.

```html
<qd-bar value="orbit" next="Trunk Jettison and Deorbit Burn Enabled">
  <qd-tab value="orbit" icon="orbit" label="Orbit"></qd-tab>
  <qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab>
</qd-bar>
```

## Right and wrong

```html right
<qd-bar value="vehicle"><qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab></qd-bar>
```

Set `value` on the bar. It writes `selected` on the tab for you.

```html wrong
<qd-bar><qd-tab value="vehicle" icon="rocket" label="Vehicle" selected></qd-tab></qd-bar>
```

There is no `rocket` glyph, and the bar overwrites `selected` when it draws.

## Accessibility

The tabs are a navigation landmark named by `label`. The current one has `aria-current="page"`. `next` is a live region, so a coming change is read out when it appears.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from tab to tab |
| `Enter`, `Space` | Opens that place |

## Where it comes from

`discovery7`: 72 px high, icons 82 px apart, a 6 px white line under the current one. SpaceX's team said why it is at the bottom: the crew "must lift their arms up to interact with the displays".
