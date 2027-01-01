---
title: Vehicle models
group: Flight instruments
order: 6
elements: spx-model
related: globe, seat
---

Dragon, Falcon 9, Super Heavy, Starship and a crew seat in three dimensions, drawn from published measurements.

## Use it for

- Showing which way the craft points, or what is open.
- Showing how large it is.

## Use something else when

- You read the angle to 0.1°. Use `spx-attitude-ball` or `spx-forward-view`.
- You need a part we didn't draw. [The sources](../VEHICLES.md) list every guess.

## Examples

### Load the models

```js
import 'spacex-unofficial-design-system/models';
```

Without a bundler, load `dist/models.js` in a second script tag.

<details>
<summary>Names and logos</summary>

The craft carry no name, no logo and no flag. Leave them that way, because those are [trademarks](../TRADEMARKS.md).

</details>

### A Dragon you can turn

```html
<div style="height: calc(440 * var(--spx-u)); width: 100%; max-width: calc(620 * var(--spx-u))">
  <spx-model name="dragon" yaw="-24" pitch="12" turnable></spx-model>
</div>
```

### To scale

Each box here is 5 display px high for each meter of `scale`.

```html
<div style="display: flex; align-items: end; justify-content: center; gap: calc(40 * var(--spx-u)); width: 100%">
  <div style="height: calc(660 * var(--spx-u)); width: calc(140 * var(--spx-u))"><spx-model name="starship-stack" scale="132"></spx-model></div>
  <div style="height: calc(390 * var(--spx-u)); width: calc(110 * var(--spx-u))"><spx-model name="falcon-9" scale="78"></spx-model></div>
  <div style="height: calc(80 * var(--spx-u)); width: calc(80 * var(--spx-u))"><spx-model name="dragon" scale="16"></spx-model></div>
</div>
```

### Parts that move

Each part goes from 0 to 1, and glides there in 0.4 s.

```html
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(30 * var(--spx-u)); height: calc(620 * var(--spx-u)); width: 100%">
  <spx-model name="dragon" yaw="-60" pitch="24" nose="1" label="Dragon with its nose cap open"></spx-model>
  <spx-model name="falcon-9" payload="none" legs="1" fins="1" label="The first stage of Falcon 9, legs and grid fins out"></spx-model>
  <spx-model name="starship" flaps="0" label="Starship with its flaps folded back"></spx-model>
</div>
```

### Measured

```html
<div style="height: calc(620 * var(--spx-u)); width: 100%; max-width: calc(700 * var(--spx-u))">
  <spx-model name="starship" measures></spx-model>
</div>
```

### Engines from below

```html
<div style="height: calc(520 * var(--spx-u)); width: 100%; max-width: calc(700 * var(--spx-u))">
  <spx-model name="super-heavy" yaw="20" pitch="-62" turnable></spx-model>
</div>
```

### A picture until it has drawn

The picture shows until the model has drawn, and without WebGL.

```xml
<spx-model name="falcon-9">
  <img src="node_modules/spacex-unofficial-design-system/dist/models/falcon-9-dark.webp" alt="">
</spx-model>
```

<details>
<summary>The pictures in the package</summary>

There is one of each vehicle in its usual pose, for a dark ground and for a white one. It fits the box the way the model does, so nothing jumps.

If you set `yaw`, `pitch` or `zoom`, make a picture of your own in that pose. Without a picture, a plain version of the model shows for about a tenth of a second.

</details>

## Right and wrong

```html right
<div style="height: calc(400 * var(--spx-u))"><spx-model name="dragon" pitch="10" turnable></spx-model></div>
```

It fills its box, so give the box a height.

```html wrong
<div style="height: calc(400 * var(--spx-u))"><spx-model name="crew-dragon" legs="1" url="dragon.glb"></spx-model></div>
```

It draws six vehicles and loads no model files. Dragon has no legs.

## Accessibility

An image with the name of the craft, and with its height and width when it shows them. If the name isn't enough, set `label`: "Dragon with its nose cap open".

With `turnable` it takes focus and says that the arrow keys turn it. Write what a reader must know beside it, and never only on a side they have to turn to. After a drag it runs on a little. Under reduced motion it takes its new pose at once and stops where a finger leaves it.

A swipe up or down on a phone still scrolls the page, and two fingers still zoom it.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the model when it has `turnable` |
| `←`, `→` | Turns it 10° |
| `↑`, `↓` | Tips it 10° |
| `Home` | Puts it back in the pose the page gave it |

## Where it comes from

The vehicle screen in `ui1` has a gray model of Dragon in its middle, nose up, and that is the light we followed. Shapes and sizes come from SpaceX's own pages and its Falcon User's Guide, and from photographs by NASA. [VEHICLES.md](../VEHICLES.md) gives the source of each number and says which ones are a guess.
