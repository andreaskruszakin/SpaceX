---
title: Vehicle models
group: Flight instruments
order: 6
elements: spx-model
related: globe, seat
---

Dragon, Falcon 9, Super Heavy, Starship and a crew seat in three dimensions, drawn from published measurements in meters. They need an import of their own, `spacex-unofficial-design-system/models`, so a page that shows no vehicle never loads them.

```js
import 'spacex-unofficial-design-system/models';
```

Without a bundler, load `dist/models.js` in a second script tag. The craft carry no name, no logo and no flag. Leave them that way: those are [trademarks](../TRADEMARKS.md).

## Use it for

- The craft on a screen about the craft: which way it points, what is open, which part is meant.
- Telling somebody how large it is, with `measures` or two vehicles to scale.

## Use something else when

- The angle has to be read to a tenth of a degree. Use `spx-attitude-ball` or `spx-forward-view`.
- You need a part we didn't draw. [How each vehicle was drawn](../VEHICLES.md) lists what is a guess.

## Examples

### A Dragon you can turn

Drag it, or use the arrow keys. It runs on a little after you let go, and Home puts it back.

```html
<div style="height: calc(440 * var(--spx-u)); width: 100%; max-width: calc(620 * var(--spx-u))">
  <spx-model name="dragon" yaw="-24" pitch="12" turnable></spx-model>
</div>
```

### To scale

`scale` says how many meters the height of the box stands for. One pixel is the same length in all three boxes here, because each box is as much taller as its `scale` is larger.

```html
<div style="display: flex; align-items: end; justify-content: center; gap: calc(40 * var(--spx-u)); width: 100%">
  <div style="height: calc(660 * var(--spx-u)); width: calc(140 * var(--spx-u))"><spx-model name="starship-stack" scale="132"></spx-model></div>
  <div style="height: calc(390 * var(--spx-u)); width: calc(110 * var(--spx-u))"><spx-model name="falcon-9" scale="78"></spx-model></div>
  <div style="height: calc(80 * var(--spx-u)); width: calc(80 * var(--spx-u))"><spx-model name="dragon" scale="16"></spx-model></div>
</div>
```

### Parts that move

`nose` opens the cap on Dragon, `legs` and `fins` belong to Falcon 9, and `flaps` to Starship. Each goes from 0 to 1. Set another number and the part glides there in 0.4 s. A Falcon 9 lands without its second stage, so put `payload="none"` beside `legs="1"`.

```html
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(30 * var(--spx-u)); height: calc(620 * var(--spx-u)); width: 100%">
  <spx-model name="dragon" yaw="-60" pitch="24" nose="1" label="Dragon with its nose cap open"></spx-model>
  <spx-model name="falcon-9" payload="none" legs="1" fins="1" label="The first stage of Falcon 9, legs and grid fins out"></spx-model>
  <spx-model name="starship" flaps="0" label="Starship with its flaps folded back"></spx-model>
</div>
```

### Measured

`measures` draws the height and the width beside the craft, in words a reader can select and a screen reader says.

```html
<div style="height: calc(620 * var(--spx-u)); width: 100%; max-width: calc(700 * var(--spx-u))">
  <spx-model name="starship" measures></spx-model>
</div>
```

### Engines from below

A `pitch` under zero looks up at it.

```html
<div style="height: calc(520 * var(--spx-u)); width: 100%; max-width: calc(700 * var(--spx-u))">
  <spx-model name="super-heavy" yaw="20" pitch="-62" turnable></spx-model>
</div>
```

### A picture until it has drawn

What stands inside the element is its still. It shows until the model has drawn with everything on its skin, and it stays where there is no WebGL or no script. Without a still the model shows a plain version of itself first, for about a tenth of a second. The package has one of every vehicle at its usual pose, for a dark ground and for a white one.

```xml
<spx-model name="falcon-9">
  <img src="node_modules/spacex-unofficial-design-system/dist/models/falcon-9-dark.webp" alt="">
</spx-model>
```

A picture fits the box the way the model does, so nothing jumps when they change places. Leave `yaw`, `pitch` and `zoom` alone then, or draw a still of your own in that pose.

## Right and wrong

```html right
<div style="height: calc(400 * var(--spx-u))"><spx-model name="dragon" pitch="10" turnable></spx-model></div>
```

It fills the box it is in, so the box needs a height.

```html wrong
<div style="height: calc(400 * var(--spx-u))"><spx-model name="crew-dragon" legs="1" url="dragon.glb"></spx-model></div>
```

It draws the six it knows and loads no model files. Dragon has no legs.

## Accessibility

An image with the name of the craft, and with its height and width when it shows them. Say what matters in `label` when the name isn't enough: "Dragon with its nose cap open".

With `turnable` it takes focus and says that the arrow keys turn it. Nothing is shown by turning alone, so whatever a reader must know goes in words beside it. Under reduced motion it takes its new pose at once and stops where a finger leaves it.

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
