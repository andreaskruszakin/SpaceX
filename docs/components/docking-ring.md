---
title: Docking ring
group: Flight instruments
order: 4
elements: spx-docking-ring
related: forward-view, status
---

The docking ring from the front: three petals that guide it in, twelve hooks that hold it.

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

When `hooks` changes, the hooks close or open one after another. The count a screen reader hears is the new one at once.

## Right and wrong

```html right
<spx-docking-ring state="contact" hooks="4"></spx-docking-ring>
```

```html wrong
<spx-docking-ring state="docked"></spx-docking-ring>
```

`docked` is no state. The ring is `open`, in `contact` or `latched`.

## Accessibility

An image that says the state and how many of the twelve hooks are closed.

## Where it comes from

Lower right of the Forward View in `discovery9`, where the ring is open. The other two states are ours.
