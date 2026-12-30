---
title: Docking camera
group: Flight instruments
order: 7
elements: spx-docking-camera
related: forward-view, hand-control, docking-ring, model
---

What a camera in the nose of the craft sees of the station's docking port, drawn from where the craft is. It stands in the `camera` slot of the Forward View, and both take the same attitude and the same `zoom`, so the port is where the scales say it is.

It needs the import of the vehicles, `spacex-unofficial-design-system/models`, so a page without a docking never loads it.

```js
import 'spacex-unofficial-design-system/models';
```

## Use it for

- A docking, from about 40 m to contact.
- Teaching what a crew lines up: the small cross on its post against the large one behind it.

## Use something else when

- There is a real picture. Put the `video` or the `img` in the `camera` slot.
- You want to show the craft from outside. Use `spx-model`.

## Examples

### In the Forward View, 19.82 m out

```html
<spx-forward-view zoom="2" pitch="-0.2" roll="0.1" pitch-error="0.2" roll-error="-0.1" pitch-rate="0.3" yaw-rate="1.6" roll-rate="-1.6"
  range="19.82" second-range="19.89" range-rate="0.01" second-range-rate="0.02" sun-right="3.2" sun-up="5">
  <spx-docking-camera slot="camera" range="19.82" pitch="-0.2" roll="0.1" marks="guides"></spx-docking-camera>
</spx-forward-view>
```

### Too far to the right

The craft is 0.12 m to the right of the way in, 1.2 m out. The small cross stands in front of the large one, so it has moved off its middle. The green square is round what to aim at.

```html
<div style="width: 100%; max-width: calc(960 * var(--spx-u)); aspect-ratio: 4 / 3">
  <spx-docking-camera range="1.2" right="0.12" marks="target"></spx-docking-camera>
</div>
```

## Right and wrong

```html right
<spx-forward-view zoom="2" yaw="0.6"><spx-docking-camera slot="camera" zoom="2" yaw="0.6" range="8"></spx-docking-camera></spx-forward-view>
```

The same `zoom` and the same attitude on both.

```html wrong
<spx-forward-view zoom="2" yaw="0.6"><spx-docking-camera slot="camera" distance="8"></spx-docking-camera></spx-forward-view>
```

`distance` is no attribute, so the port stays 20 m away, and without `yaw` it stands 0.6° off the scale.

## Accessibility

An image that says how far the port is and how far the craft is off to a side. The Forward View around it says the attitude. Where there is no WebGL it stays empty, and all the numbers are still there. It draws only while it is on the screen, and under reduced motion it goes to its new place at once.

## Where it comes from

Shane Mielke's [film of a docking](https://shanemielke.com/work/spacex/crew-dragon-displays/) shows the Forward View at 19.82 m and at 4.44 m. The port is our own model. Its ring, guides, hooks and target follow the drawings of the [International Docking System Standard](https://ntrs.nasa.gov/citations/20220011643), and what stands round them follows the film. [VEHICLES.md](../VEHICLES.md#the-docking-port) has every size.

The film marks the guides in green, and a moment later the target. We don't know why it changes. On our docking screen the target is marked while there is something to correct, and the guides once the craft is inside the limits for a contact.
