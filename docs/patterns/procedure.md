---
title: Run a procedure
order: 3
elements: spx-status, spx-step, spx-check, spx-note, spx-scroll, spx-button
---

Put each command and each value to watch inside the step that asks for it.

## Write the steps

Mark a finished step `done`. Set `met` on a check when the craft reports what the step expects.

```html
<div style="display: grid; gap: calc(var(--spx-space-group) * var(--spx-u)); width: calc(860 * var(--spx-u)); max-width: 100%">
  <spx-status look="line" state="running" label="Section 2: in progress"></spx-status>
  <spx-step number="2.2" done>Confirm every umbilical is connected.</spx-step>
  <spx-step number="2.3">On ground GO to pressurize - command:
    <spx-button slot="body" kind="command">Initiate suit leak check</spx-button>
  </spx-step>
  <spx-step number="2.4">Monitor suit delta pressures until time remaining reaches zero:
    <spx-check slot="body" label="Time remaining in leak check" value="42" unit="s"></spx-check>
    <spx-check slot="body" label="Seat 1 suit status" value="Nominal" met></spx-check>
  </spx-step>
</div>
```

## Warn above the button that finishes it

```html
<spx-note>Keep still for the last 15 seconds, or the pressure reading is wrong and the check starts over.</spx-note>
```

## Get it right

- One action to a step. An "and" in it usually means two steps.
- Put a long list in a `spx-scroll`, and set `opens-on` to the step the crew has reached.
- Keep the button that finishes it `disabled` until `spx-scroll` sends `end`.

## Start from the whole screen

```sh
npx spacex-unofficial-design-system screen procedure > procedure.html
```
