---
title: Globe and map
group: Flight instruments
order: 5
elements: qd-globe
related: readout, forward-view
---

The Earth under the craft, as a ball or as a flat map: where the craft is, the path ahead of it, and who can see it. Land is gray and water is nearly the color of space, so the path is the brightest thing on it.

## Use it for

- `view="globe"`: the next half orbit, and what it passes over.
- `view="map"`: a path that goes round more than once, because the ball hides half of it.

## Use something else when

- You need streets, borders or a place smaller than a country. This picture has 20 km to a pixel. Use a map library.

## Examples

### Following the craft

```html
<div style="height: calc(760 * var(--qd-u)); width: calc(900 * var(--qd-u))">
  <qd-globe turnable follow inclination="51.62" node="-82" along="75" ahead="300" behind="36" tag="A2"
    windows="[[0,30],[50,84]]" places='[{"name":"Dubai","latitude":25.2,"longitude":55.3}]'></qd-globe>
</div>
```

### The whole Earth, flat

`pad` adds arrows, a button that goes back to the craft, and plus and minus.

```html
<div style="height: calc(700 * var(--qd-u)); width: calc(900 * var(--qd-u))">
  <qd-globe view="map" turnable pad longitude="33" inclination="51.65" node="-81.4" along="198.5" ahead="520" near="360" tag="A2"></qd-globe>
</div>
```

## Right and wrong

```html right
<div style="height: calc(400 * var(--qd-u))"><qd-globe view="map" turnable pad></qd-globe></div>
```

It fills the box it is in, so the box needs a height.

```html wrong
<div style="height: calc(400 * var(--qd-u))"><qd-globe view="flat" projection="mercator"></qd-globe></div>
```

The views are `globe` and `map`. The map is equirectangular, a degree the same size everywhere, and it can't be changed.

## Accessibility

An image that says where the craft is, in whole degrees. When it can be turned it takes focus, the arrow keys turn it, and the pad's buttons each have a name.

The ground is drawn on the graphics card. A browser that has none, or a page where the picture didn't arrive, shows the edge of the Earth and a line every 30° instead, with the path and the places where they belong.

## Where it comes from

The ball in `discovery7`: eleven points of coast put the camera 3.14 Earth radii from the center, facing 21° N 18° E, with a mean error of 14.4 px. The map in `discovery10`: 4.64 px for a degree both ways. The Earth is NASA's Blue Marble.
