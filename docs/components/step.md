---
title: Step
group: Procedures
order: 1
elements: spx-step
related: check, note, button
---

One numbered instruction, with the checks or the command it needs underneath.

## Use it for

- A procedure that people read out over the radio, one step at a time.

## Use something else when

- The items have no order. Use `spx-row` in a `spx-panel`.
- The craft runs it by itself. Use `spx-phase`.

## Examples

### A command, then what to watch

```html
<spx-step number="2.3">On ground GO to pressurize - command:
  <spx-button slot="body" kind="command">Initiate suit leak check</spx-button>
</spx-step>
<spx-step number="2.4">Monitor suit delta pressures until time remaining reaches zero:
  <spx-check slot="body" label="Time remaining in leak check" value="42" unit="s"></spx-check>
  <spx-check slot="body" label="Seat 1 suit status" value="Nominal" met></spx-check>
</spx-step>
```

### Finished

```html
<spx-step number="2.1" done>Close and lock visors.</spx-step>
<spx-step number="2.2">Confirm all four visors are locked.</spx-step>
```

## Right and wrong

```html right
<spx-step number="2.4">Monitor suit delta pressures.</spx-step>
```

The number is the one the crew says: "two point four".

```html wrong
<spx-step number="2.4" state="done">Monitor suit delta pressures.</spx-step>
```

A finished step takes `done`. It has no `state`.

## Accessibility

The number and the sentence are read together, and a finished step adds "done".

## Where it comes from

`discovery1` for steps 2.3 and 2.4, `discovery7` for steps in a panel. The number hangs outside the text, so every line of a step starts at the same edge.
