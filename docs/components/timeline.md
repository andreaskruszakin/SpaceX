---
title: Timeline
group: Navigation
order: 3
elements: spx-timeline, spx-phase-group, spx-phase
children: spx-timeline > spx-phase-group, spx-phase-group > spx-phase
related: column, status, clock
---

The flight from top to bottom: what has happened, what is happening, what comes next. Folded it is a rail beside the screen. Open it shows the times.

## Use it for

- Phases that follow each other, with the procedures the crew runs alongside.

## Use something else when

- It is the steps of one procedure. Use `spx-step`.
- It is a list of places. Use `spx-bar` or `spx-dock`.

## Examples

### Folded

```html
<div style="width: calc(114 * var(--spx-u))">
  <spx-timeline value="coast">
    <spx-phase-group label="Nominal Timeline">
      <spx-phase value="depart" label="Depart 3 Burn" state="done"></spx-phase>
      <spx-phase value="coast" label="Coast to Trunk Jettison" state="running" progress="0.6" seconds="1377"></spx-phase>
      <spx-phase value="claw" label="Claw Separation Prep" progress="0" seconds="144"></spx-phase>
    </spx-phase-group>
  </spx-timeline>
</div>
```

### Open

```html
<div style="width: calc(520 * var(--spx-u))">
  <spx-timeline value="coast" expanded>
    <spx-phase-group label="Nominal Timeline">
      <spx-phase value="depart" label="Depart 3 Burn" state="done"></spx-phase>
      <spx-phase value="coast" label="Coast to Trunk Jettison" state="running" progress="0.6" seconds="1377"></spx-phase>
      <spx-phase value="claw" label="Claw Separation Prep" progress="0" seconds="144"></spx-phase>
    </spx-phase-group>
    <spx-phase-group label="Crew Actions for Entry">
      <spx-phase value="chute" label="Manual Chute Deploy" state="manual"></spx-phase>
    </spx-phase-group>
  </spx-timeline>
</div>
```

## Right and wrong

```html right
<spx-timeline value="chute"><spx-phase-group label="Crew Actions for Entry"><spx-phase value="chute" label="Manual Chute Deploy" state="manual"></spx-phase></spx-phase-group></spx-timeline>
```

`manual` marks something a person starts. It has no clock, so it has no `progress`.

```html wrong
<spx-timeline value="chute"><spx-phase-group label="Crew Actions for Entry"><spx-phase value="chute" label="Manual Chute Deploy" state="skipped"></spx-phase></spx-phase-group></spx-timeline>
```

The states are `done`, `running`, `pending` and `manual`.

## Accessibility

A navigation landmark. The current phase has `aria-current="step"`. A folded phase keeps its full name for a screen reader and as a tooltip.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from phase to phase |
| `Enter`, `Space` | Opens that phase |

## Where it comes from

Folded in the middle screen of `discovery7`, 114 px wide. Open in `discovery8`, 360 px.
