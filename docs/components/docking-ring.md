---
title: Docking ring
group: Flight instruments
order: 4
elements: spx-docking-ring
related: forward-view, status
---

The docking ring from the front. Three petals guide it in, and twelve hooks hold it.

## Use it for

- The last meters of a docking and the minutes after it.

## Use something else when

- Nothing is docking. Leave the corner of the Forward View empty.

## Examples

### Open, touching, held

```html
<spx-docking-ring></spx-docking-ring>
<spx-docking-ring state="contact" hooks="4"></spx-docking-ring>
<spx-docking-ring state="latched" hooks="12"></spx-docking-ring>
```

When `hooks` changes, they close or open one after another.

## Right and wrong

```html right
<spx-docking-ring state="contact" hooks="4"></spx-docking-ring>
```

```html wrong
<spx-docking-ring state="docked"></spx-docking-ring>
```

The states are `open`, `contact` and `latched`.

## Accessibility

An image that says the state and how many of the twelve hooks are closed. While the hooks move one after another, a screen reader already has the new count.

## Where it comes from

Lower right of the Forward View in `discovery9`, where the ring is open. The other two states are ours.
