---
title: Icon
group: Screen
order: 8
elements: spx-icon
related: button, dock
---

One glyph from the set, in the color of the text around it.

## Use it for

- A glyph or a state, beside the word that names it.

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

### One of your own

Draw it on a grid of 32 px, filled or with 2 px lines, in `currentColor`.

```html
<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 4V28M4 16H28"/></svg>
```

## Right and wrong

```html right
<span><spx-icon name="air" status="caution"></spx-icon> Cabin air: caution</span>
```

```html wrong
<spx-icon name="air" status="caution"></spx-icon>
```

A colorblind person can't read this state. Put the word beside it.

## Accessibility

Without `label` the glyph is hidden from screen readers. With one it is an image with that name.

## Where it comes from

Every path was drawn for this package on a 32 px grid. None was traced. Shapes follow the bar in `discovery7`, the dock in `ui1` and the keys in the NASA photograph `jsc2022e068617`. `rest` stands over a seat that has stopped turning, in `inspiration4_2`.
