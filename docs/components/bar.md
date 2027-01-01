---
title: Bar and tab
group: Navigation
order: 1
elements: spx-bar, spx-tab
children: spx-bar > spx-tab 1-5
related: dock, signal, readout
---

The bottom of every screen: the places to go, the craft's state, its radio links and the time.

## Use it for

- The same five places, in the same order, on every screen.

## Use something else when

- You need sections inside one place. Use `spx-dock`.
- You need the order of the flight. Use `spx-timeline`.

## Examples

### With the craft's state and links

```html
<spx-bar value="orbit">
  <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
  <spx-tab value="attitude" icon="attitude" label="Forward view"></spx-tab>
  <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
  <spx-tab value="procedures" icon="procedures" label="Procedures"></spx-tab>
  <spx-tab value="settings" icon="settings" label="Settings"></spx-tab>
  <spx-readout slot="state" size="fine" align="end" label="Current state" value="Far Field Pointing Deorbit"></spx-readout>
  <spx-readout slot="mode" size="fine" label="Pointing mode" value="Sun + GEO"></spx-readout>
  <spx-signal slot="links" label="SPX"><spx-pass label="GND" seconds="387" left="0.96"></spx-pass></spx-signal>
  <span slot="clock">79/14:23:55Z</span>
</spx-bar>
```

### With the time since liftoff

```html
<spx-bar value="vehicle">
  <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
  <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
  <span slot="clock">344/16:31:09Z</span>
  <span slot="clock">T+12:28:13</span>
</spx-bar>
```

### Before the craft changes state by itself

`next` lights up the middle of the bar.

```html
<spx-bar value="orbit" next="Trunk Jettison and Deorbit Burn Enabled">
  <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
  <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
</spx-bar>
```

## Right and wrong

```html right
<spx-bar value="vehicle"><spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab></spx-bar>
```

Set `value` on the bar. It selects the tab.

```html wrong
<spx-bar><spx-tab value="vehicle" icon="rocket" label="Vehicle" selected></spx-tab></spx-bar>
```

There is no `rocket` glyph, and the bar overwrites `selected`.

## Accessibility

The tabs are a navigation landmark named by `label`. The current one has `aria-current="page"`. `next` is a live region, so a coming change is read out when it appears.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from tab to tab |
| `Enter`, `Space` | Opens that place |

## Where it comes from

`discovery7`: 72 px high, icons 82 px apart, a 6 px white line under the current one. SpaceX's team said why it is at the bottom: the crew "must lift their arms up to interact with the displays".
