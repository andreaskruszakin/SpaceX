---
title: Timeline
group: Navigation
order: 3
elements: qd-timeline, qd-phase-group, qd-phase
children: qd-timeline > qd-phase-group, qd-phase-group > qd-phase
related: column, status, clock
---

The flight from top to bottom: what has happened, what is happening, what comes next. Folded it is a rail beside the screen. Open it shows the times.

## Use it for

- Phases that follow each other, with the procedures the crew runs alongside.

## Use something else when

- It is the steps of one procedure. Use `qd-step`.
- It is a list of places. Use `qd-bar` or `qd-dock`.

## Examples

### Folded

```html
<div style="width: calc(114 * var(--qd-u))">
  <qd-timeline value="coast">
    <qd-phase-group label="Nominal Timeline">
      <qd-phase value="depart" label="Depart 3 Burn" state="done"></qd-phase>
      <qd-phase value="coast" label="Coast to Trunk Jettison" state="running" progress="0.6" seconds="1377"></qd-phase>
      <qd-phase value="claw" label="Claw Separation Prep" progress="0" seconds="144"></qd-phase>
    </qd-phase-group>
  </qd-timeline>
</div>
```

### Open

```html
<div style="width: calc(520 * var(--qd-u))">
  <qd-timeline value="coast" expanded>
    <qd-phase-group label="Nominal Timeline">
      <qd-phase value="depart" label="Depart 3 Burn" state="done"></qd-phase>
      <qd-phase value="coast" label="Coast to Trunk Jettison" state="running" progress="0.6" seconds="1377"></qd-phase>
      <qd-phase value="claw" label="Claw Separation Prep" progress="0" seconds="144"></qd-phase>
    </qd-phase-group>
    <qd-phase-group label="Crew Actions for Entry">
      <qd-phase value="chute" label="Manual Chute Deploy" state="manual"></qd-phase>
    </qd-phase-group>
  </qd-timeline>
</div>
```

## Right and wrong

```html right
<qd-timeline value="chute"><qd-phase-group label="Crew Actions for Entry"><qd-phase value="chute" label="Manual Chute Deploy" state="manual"></qd-phase></qd-phase-group></qd-timeline>
```

`manual` marks something a person starts. It has no clock, so it has no `progress`.

```html wrong
<qd-timeline value="chute"><qd-phase-group label="Crew Actions for Entry"><qd-phase value="chute" label="Manual Chute Deploy" state="skipped"></qd-phase></qd-phase-group></qd-timeline>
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
