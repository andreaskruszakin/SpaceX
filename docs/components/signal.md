---
title: Signal and pass
group: Values
order: 5
elements: spx-signal, spx-pass
children: spx-signal > spx-pass 0-3
related: bar
---

One radio link: who is at the other end, whether video and data are flowing, and the passes it runs over with the time each has left.

## Use it for

- The links in the bar. Both stay visible when one is down, so its absence is a fact and no surprise.

## Use something else when

- It is a wired connection between computers. Use a `spx-row` with "Connected".

## Examples

### Up over two routes, and down

```html
<spx-signal label="SPX">
  <spx-pass label="GND" seconds="387" left="0.96"></spx-pass>
  <spx-pass label="TDRS" seconds="205" left="0.4"></spx-pass>
</spx-signal>
<spx-signal label="ISS" down></spx-signal>
```

## Right and wrong

```html right
<spx-signal label="ISS" down></spx-signal>
```

```html wrong
<spx-signal label="ISS" status="offline"></spx-signal>
```

A link is up or `down`. It has no `status`.

## Accessibility

Read as one phrase: the name, "connected" or "no signal", then each pass with its time and its route.

## Where it comes from

`discovery7` and `discovery10`: SPX over GND and TDRS, and a dim ISS. What the two small arrows mean is our reading: video, and data coming down.
