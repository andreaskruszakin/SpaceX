---
title: Icon
group: Screen
order: 8
elements: qd-icon
related: button, dock
---

One glyph from the set, in the color of the text around it. Every path was drawn for this package on a 32 px grid. None was traced.

## Use it for

- A glyph beside a word, or a state that a word next to it already names.

## Use something else when

- Someone can press it. Use `qd-button` with `icon`.

## Examples

### In a status color

```html
<qd-icon name="air" status="caution" label="Cabin air, caution"></qd-icon>
<qd-icon name="power" status="degraded" label="Power, degraded"></qd-icon>
<qd-icon name="met" label="Fine"></qd-icon>
```

### Larger

```html
<qd-icon name="orbit" style="--qd-icon-size: calc(64 * var(--qd-u))"></qd-icon>
```

## Right and wrong

```html right
<span><qd-icon name="air" status="caution"></qd-icon> Cabin air: caution</span>
```

```html wrong
<qd-icon name="air" status="caution"></qd-icon>
```

A color alone tells a colorblind crew member nothing. Put the word beside it, or in `label`.

## Accessibility

Without `label` the glyph is hidden from screen readers. With one it is an image with that name.

## Where it comes from

Shapes follow the bar in `discovery7`, the dock in `ui1` and the keys in the NASA photograph `jsc2022e068617`.
