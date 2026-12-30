---
title: Run a procedure
order: 3
elements: qd-status, qd-step, qd-check, qd-note, qd-scroll, qd-button
---

A numbered list that the crew reads aloud, with the commands and the values it asks for inside the steps. Nobody has to leave the page to do what a step says.

## A step, its command and what to watch

A finished step is marked `done`. A check shows what the craft reports beside what the step expects, and you set `met` once the two agree.

```html
<div style="display: grid; gap: calc(var(--qd-space-group) * var(--qd-u)); width: calc(860 * var(--qd-u)); max-width: 100%">
  <qd-status look="line" state="running" label="Section 2: in progress"></qd-status>
  <qd-step number="2.2" done>Confirm every umbilical is connected.</qd-step>
  <qd-step number="2.3">On ground GO to pressurize - command:
    <qd-button slot="body" kind="command">Initiate suit leak check</qd-button>
  </qd-step>
  <qd-step number="2.4">Monitor suit delta pressures until time remaining reaches zero:
    <qd-check slot="body" label="Time remaining in leak check" value="42" unit="s"></qd-check>
    <qd-check slot="body" label="Seat 1 suit status" value="Nominal" met></qd-check>
  </qd-step>
</div>
```

## What can go wrong, said before it does

A caution stands above the button that finishes the procedure, where it's read on the way to it.

```html
<qd-note>Keep still for the last 15 seconds, or the pressure reading is wrong and the check starts over.</qd-note>
```

## Get it right

- One action to a step. "And" in a step usually means it is two.
- Put a long list in a `qd-scroll` and give it `opens-on`, so it opens at the step the crew has reached.
- Keep the button that finishes it `disabled` until `qd-scroll` sends `end`.
- The whole thing is in `npx quietdark screen procedure`.
