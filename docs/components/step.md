---
title: Step
group: Procedures
order: 1
elements: qd-step
related: check, note, button
---

One numbered instruction, with the checks or the command it needs underneath.

## Use it for

- A procedure that people read out over the radio, one step at a time.

## Use something else when

- The items have no order. Use `qd-row` in a `qd-panel`.
- The craft runs it by itself. Use `qd-phase`.

## Examples

### A command, then what to watch

```html
<qd-step number="2.3">On ground GO to pressurize - command:
  <qd-button slot="body" kind="command">Initiate suit leak check</qd-button>
</qd-step>
<qd-step number="2.4">Monitor suit delta pressures until time remaining reaches zero:
  <qd-check slot="body" label="Time remaining in leak check" value="42" unit="s"></qd-check>
  <qd-check slot="body" label="Seat 1 suit status" value="Nominal" met></qd-check>
</qd-step>
```

### Finished

```html
<qd-step number="2.1" done>Close and lock visors.</qd-step>
<qd-step number="2.2">Confirm all four visors are locked.</qd-step>
```

## Right and wrong

```html right
<qd-step number="2.4">Monitor suit delta pressures.</qd-step>
```

The number is the one the crew says: "two point four".

```html wrong
<qd-step number="2.4" state="done">Monitor suit delta pressures.</qd-step>
```

A finished step takes `done`. It has no `state`.

## Accessibility

The number and the sentence are read together, and a finished step adds "done".

## Where it comes from

`discovery1` for steps 2.3 and 2.4, `discovery7` for steps in a panel. The number hangs outside the text, so every line of a step starts at the same edge.
