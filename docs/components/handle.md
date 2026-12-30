---
title: Handle
group: Cabin and keys
order: 4
elements: qd-handle
related: guard, keys
---

The last resort: a handle that is pulled, then twisted. Two different movements in a row, so neither a knock nor a reflex can set it off.

## Use it for

- One action per console, the one that can't be taken back.

## Use something else when

- There is a second one. Two last resorts means neither is.
- Execute and Cancel are enough. Use `kind="command"`.

## Examples

### Pull down, then twist right

```html
<qd-handle></qd-handle>
```

## Right and wrong

```html right
<qd-handle label="Eject"></qd-handle>
```

Listen for `release`. `pull` only says that it is out.

```html wrong
<qd-handle label="Eject" confirm></qd-handle>
```

Two movements already are the confirmation, and there is no `confirm`.

## Accessibility

A slider. Down pulls it in quarters, Right twists it by 15°, Escape puts it back. Its name says how, and its value says how far it is.

### Keyboard

| Key | What it does |
| --- | --- |
| `↓`, `↑` | Pulls it out or pushes it in by a quarter |
| `→`, `←` | Twists it by 15°, once it is all the way out |
| `Escape` | Puts it back |

## Where it comes from

`jsc2022e068617` shows the handle. NASA's crew described it as pulled, then twisted.
