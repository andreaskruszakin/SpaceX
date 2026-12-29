---
title: Signal and pass
group: Values
order: 5
elements: qd-signal, qd-pass
children: qd-signal > qd-pass 0-3
related: bar
---

One radio link: who is at the other end, whether video and data are flowing, and the passes it runs over with the time each has left.

## Use it for

- The links in the bar. Both stay visible when one is down, so its absence is a fact and no surprise.

## Use something else when

- It is a wired connection between computers. Use a `qd-row` with "Connected".

## Examples

### Up over two routes, and down

```html
<qd-signal label="SPX">
  <qd-pass label="GND" seconds="387" left="0.96"></qd-pass>
  <qd-pass label="TDRS" seconds="205" left="0.4"></qd-pass>
</qd-signal>
<qd-signal label="ISS" down></qd-signal>
```

## Right and wrong

```html right
<qd-signal label="ISS" down></qd-signal>
```

```html wrong
<qd-signal label="ISS" status="offline"></qd-signal>
```

A link is up or `down`. It has no `status`.

## Accessibility

Read as one phrase: the name, "connected" or "no signal", then each pass with its time and its route.

## Where it comes from

`discovery7` and `discovery10`: SPX over GND and TDRS, and a dim ISS. What the two small arrows mean is our reading: video, and data coming down.
