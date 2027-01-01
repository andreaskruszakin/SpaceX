---
title: Handle
group: Cabin and keys
order: 4
elements: spx-handle
related: guard, keys
---

The last resort. Someone pulls it, then twists it, so a knock can't set it off.

## Use it for

- The one action on a console that can't be taken back.

## Use something else when

- The console already has a handle. Use `spx-guard`.
- Execute and Cancel are enough. Use `spx-button` with `kind="command"`.

## Examples

### Pull down, then twist right

```html
<spx-handle></spx-handle>
```

## Right and wrong

```html right
<spx-handle label="Eject"></spx-handle>
```

Act on `release`. `pull` comes before it, when the handle is out.

```html wrong
<spx-handle label="Eject" confirm></spx-handle>
```

There is no `confirm`. The pull and the twist confirm it.

## Accessibility

A slider. Down pulls it in quarters, Right twists it by 15°, Escape puts it back. Its name says how, and its value says how far it is.

### Keyboard

| Key | What it does |
| --- | --- |
| `↓`, `↑` | Pulls it out or pushes it in by a quarter |
| `→`, `←` | Twists it by 15°, once it is all the way out |
| `Escape` | Puts it back |

## Where it comes from

`jsc2022e068617` shows a bar with red ends on a stem, over a round disc in a panel with a red line round it. SpaceX's photographs of the cabin show EJECT twice on the disc, between two arrows. NASA's crew described the handle as pulled, then twisted.
