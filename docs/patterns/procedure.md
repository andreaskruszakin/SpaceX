---
title: Run a procedure
order: 3
elements: spx-status, spx-step, spx-check, spx-note, spx-scroll, spx-button
---

A numbered list that the crew reads aloud, with the commands and the values it asks for inside the steps. Nobody has to leave the page to do what a step says.

## A step, its command and what to watch

A finished step is marked `done`. A check shows what the craft reports beside what the step expects, and you set `met` once the two agree.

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

## What can go wrong, said before it does

A caution stands above the button that finishes the procedure, where it's read on the way to it.

```html
<spx-note>Keep still for the last 15 seconds, or the pressure reading is wrong and the check starts over.</spx-note>
```

## Get it right

- One action to a step. "And" in a step usually means it is two.
- Put a long list in a `spx-scroll` and give it `opens-on`, so it opens at the step the crew has reached.
- Keep the button that finishes it `disabled` until `spx-scroll` sends `end`.
- The whole thing is in `npx spacex-unofficial-design-system screen procedure`.
