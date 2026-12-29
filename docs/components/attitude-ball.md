---
title: Attitude ball
group: Flight instruments
order: 2
elements: qd-attitude-ball
related: forward-view
---

The craft inside a globe of directions. The light half is up. The figures are tens of degrees, so 3 is 30°.

## Use it for

- The corner of the Forward View, or a small panel that has to show which way the craft points.

## Use something else when

- Someone is flying by hand. They need the numbers of a `qd-forward-view`.

## Examples

### Level, and pitched and rolled

```html
<qd-attitude-ball></qd-attitude-ball>
<qd-attitude-ball pitch="28" yaw="-48" roll="22" pitch-error="-6" yaw-error="9"></qd-attitude-ball>
```

## Right and wrong

```html right
<qd-attitude-ball pitch="28" yaw="-48" roll="22"></qd-attitude-ball>
```

```html wrong
<qd-attitude-ball x="28" y="-48" z="22"></qd-attitude-ball>
```

The axes are pitch, yaw and roll. X, Y and Z come from fan redrawings of this screen.

## Accessibility

An image whose name gives all three angles.

## Where it comes from

Lower left of the Forward View in `discovery16`.
