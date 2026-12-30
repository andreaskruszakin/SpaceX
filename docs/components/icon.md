---
title: Icon
group: Screen
order: 8
elements: spx-icon
related: button, dock
---

One glyph from the set, in the color of the text around it. Every path was drawn for this package on a 32 px grid. None was traced.

## Use it for

- A glyph beside a word, or a state that a word next to it already names.

## Use something else when

- Someone can press it. Use `spx-button` with `icon`.

## Examples

### In a status color

```html
<spx-icon name="air" status="caution" label="Cabin air, caution"></spx-icon>
<spx-icon name="power" status="degraded" label="Power, degraded"></spx-icon>
<spx-icon name="met" label="Fine"></spx-icon>
```

### Larger

```html
<spx-icon name="orbit" style="--spx-icon-size: calc(64 * var(--spx-u))"></spx-icon>
```

## Right and wrong

```html right
<span><spx-icon name="air" status="caution"></spx-icon> Cabin air: caution</span>
```

```html wrong
<spx-icon name="air" status="caution"></spx-icon>
```

A color alone tells a colorblind crew member nothing. Put the word beside it, or in `label`.

## Accessibility

Without `label` the glyph is hidden from screen readers. With one it is an image with that name.

## Where it comes from

Shapes follow the bar in `discovery7`, the dock in `ui1` and the keys in the NASA photograph `jsc2022e068617`. `rest` stands over a seat that has stopped turning, in `inspiration4_2`.
