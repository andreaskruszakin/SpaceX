---
title: Attitude ball
group: Flight instruments
order: 2
elements: spx-attitude-ball
related: forward-view
---

Which way the craft points, on a ball. The light half is up, and 3 means 30°.

## Use it for

- The corner of the Forward View, or a small panel.

## Use something else when

- Someone is flying by hand. Use `spx-forward-view`.

## Examples

### Level, and pitched and rolled

```html
<spx-attitude-ball></spx-attitude-ball>
<spx-attitude-ball pitch="28" yaw="-48" roll="22" pitch-error="-6" yaw-error="9"></spx-attitude-ball>
```

<details>
<summary>How to read the figures</summary>

The figures are tens of degrees. Large ones are pitch, and small ones are yaw. The poles are at the sides.

</details>

## Right and wrong

```html right
<spx-attitude-ball pitch="28" yaw="-48" roll="22"></spx-attitude-ball>
```

```html wrong
<spx-attitude-ball x="28" y="-48" z="22"></spx-attitude-ball>
```

The axes are `pitch`, `yaw` and `roll`.

## Accessibility

An image whose name gives all three angles.

Pitch goes all the way round, −180 to 180. Yaw stops at the poles, −90 to 90.

## Where it comes from

X, Y and Z come from fan redrawings of this screen.

Lower left of the Forward View in `discovery9` and `discovery16`. Both show the attitude in figures too, and with it all 33 figures on the two balls fall within 2.3 px of the photographs. [EVIDENCE.md](../EVIDENCE.md#the-forward-view-is-a-camera) has more.
