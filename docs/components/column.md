---
title: Column
group: Screen
order: 3
elements: spx-column
related: scroll, panel, step, timeline
---

A column of panels with its title on top. The title stays while the panels scroll, and a thick thumb shows how much is below.

## Use it for

- The steps, conditions and preparations of one phase, beside the globe.

## Use something else when

- The content fits without scrolling and has no title. Stack `spx-panel` elements.
- It is a procedure with notes beside its steps. Lay out `spx-step` and `spx-note` on a grid, as `examples/procedure.html` does.

## Examples

### A phase with its conditions

```html
<div style="height: calc(420 * var(--spx-u)); width: calc(700 * var(--spx-u))">
  <spx-column heading="Coast to Trunk Jettison">
    <spx-button slot="nav" icon="back" label="Previous phase"></spx-button>
    <spx-button slot="nav" icon="forward" label="Next phase"></spx-button>
    <spx-status slot="status" state="running" seconds="1377"></spx-status>
    <spx-panel kind="interrupt" heading="Crew Interrupt Conditions">
      <spx-row label="30° sustained attitude error" value="FAR FIELD POINTING"></spx-row>
      <spx-row label="600°/m attitude rate" value="FAR FIELD POINTING"></spx-row>
    </spx-panel>
    <spx-panel kind="preparation" heading="Crew Deorbit Preparation">
      <spx-row label="NLT Deorbit Burn – 1 hr" value="Deorbit Burn Brief"></spx-row>
      <spx-row label="NLT Deorbit Burn – 30 min" value="Review Reference Content"></spx-row>
    </spx-panel>
  </spx-column>
</div>
```

## Right and wrong

```html right
<div style="height: calc(200 * var(--spx-u))"><spx-column heading="Deorbit Burn"><spx-panel>Burn in 8 min</spx-panel></spx-column></div>
```

The column fills the height of its box and scrolls inside it, so the box needs a height.

```html wrong
<spx-column title="Deorbit Burn"><spx-panel>Burn in 8 min</spx-panel></spx-column>
```

The name goes in `heading`. `title` would leave the top of the column empty.

## Accessibility

The heading is announced at level 2. Set `heading-level` when your page needs another. The scrolling part is a region with the heading's name. It takes focus only when there is something to scroll, and then the arrow keys move it.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the panels when there is something to scroll |
| `↑`, `↓` | Scrolls them |

## Where it comes from

`discovery7`: 702 px wide, a 32 px title, back and forward buttons 60 px wide and 12 px apart, a 12 px thumb at the right edge.
