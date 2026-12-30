---
title: Column
group: Screen
order: 3
elements: qd-column
related: scroll, panel, step, timeline
---

A column of panels with its title on top. The title stays while the panels scroll, and a thick thumb shows how much is below.

## Use it for

- The steps, conditions and preparations of one phase, beside the globe.

## Use something else when

- The content fits without scrolling and has no title. Stack `qd-panel` elements.
- It is a procedure with notes beside its steps. Lay out `qd-step` and `qd-note` on a grid, as `examples/procedure.html` does.

## Examples

### A phase with its conditions

```html
<div style="height: calc(420 * var(--qd-u)); width: calc(700 * var(--qd-u))">
  <qd-column heading="Coast to Trunk Jettison">
    <qd-button slot="nav" icon="back" label="Previous phase"></qd-button>
    <qd-button slot="nav" icon="forward" label="Next phase"></qd-button>
    <qd-status slot="status" state="running" seconds="1377"></qd-status>
    <qd-panel kind="interrupt" heading="Crew Interrupt Conditions">
      <qd-row label="30° sustained attitude error" value="FAR FIELD POINTING"></qd-row>
      <qd-row label="600°/m attitude rate" value="FAR FIELD POINTING"></qd-row>
    </qd-panel>
    <qd-panel kind="preparation" heading="Crew Deorbit Preparation">
      <qd-row label="NLT Deorbit Burn – 1 hr" value="Deorbit Burn Brief"></qd-row>
      <qd-row label="NLT Deorbit Burn – 30 min" value="Review Reference Content"></qd-row>
    </qd-panel>
  </qd-column>
</div>
```

## Right and wrong

```html right
<div style="height: calc(200 * var(--qd-u))"><qd-column heading="Deorbit Burn"><qd-panel>Burn in 8 min</qd-panel></qd-column></div>
```

The column fills the height of its box and scrolls inside it, so the box needs a height.

```html wrong
<qd-column title="Deorbit Burn"><qd-panel>Burn in 8 min</qd-panel></qd-column>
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
