---
title: Globe and map
group: Flight instruments
order: 5
elements: spx-globe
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
<div style="height: calc(760 * var(--spx-u)); width: calc(900 * var(--spx-u))">
  <spx-globe turnable follow inclination="51.4" node="-80.2" along="77.6" ahead="300" behind="36" tag="A2"
    windows="[[0,30],[50,84]]" places='[{"name":"Dubai","latitude":25.2,"longitude":55.3}]'></spx-globe>
</div>
```

### The whole Earth, flat

`pad` adds arrows, a button that goes back to the craft, and plus and minus. `events` marks what happens on the path, in degrees ahead of the craft.

```html
<div style="height: calc(700 * var(--spx-u)); width: calc(900 * var(--spx-u))">
  <spx-globe view="map" turnable pad longitude="33" inclination="52" node="-80.2" along="197.4" ahead="520" near="360" tag="A2"
    events='[{"at":4,"name":"Burn start"},{"at":48,"name":"Burn stop"}]'></spx-globe>
</div>
```

## Right and wrong

```html right
<div style="height: calc(400 * var(--spx-u))"><spx-globe view="map" turnable pad></spx-globe></div>
```

It fills the box it is in, so the box needs a height.

```html wrong
<div style="height: calc(400 * var(--spx-u))"><spx-globe view="flat" projection="mercator"></spx-globe></div>
```

The views are `globe` and `map`. The map is equirectangular, a degree the same size everywhere, and it can't be changed.

## Accessibility

An image that says where the craft is, in whole degrees. When it can be turned it takes focus, the arrow keys turn it, and the pad's buttons each have a name.

The ground is drawn on the graphics card. A browser that has none, or a page where the picture didn't arrive, shows the edge of the Earth and a line every 30° instead, with the path and the places where they belong.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the globe when it has `turnable`, then to its pad |
| `←`, `→` | Turns it 5° west or east |
| `↑`, `↓` | Turns it 5° north or south |

## Where it comes from

The ball in `discovery7`: its coasts put the camera 3.6 Earth radii from the center, facing 20° N 20.5° E, and six stretches of coast sit within 5 px of the photograph. The map in `discovery10`: 4.6 px for a degree both ways. The Earth is NASA's Blue Marble with its sea ice taken off. [EVIDENCE.md](../EVIDENCE.md#the-globe-the-map-and-the-orbit) has the orbit too.
