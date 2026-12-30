---
title: Send a command
order: 1
elements: spx-button, spx-keys, spx-key, spx-dialog
---

One press arms, a press somewhere else sends. Use it for anything that changes the craft: attitude, engines, valves, pressure, a system on or off.

## The pair

The button sits on the glass and the two keys on the panel under it. Keep them apart, so one slip can't do both.

```html
<spx-button id="pointing" kind="command">Far field pointing</spx-button>
<spx-keys label="Answer" columns="2" lip="red">
  <spx-key label="Cancel" icon="cancel" action="cancel"></spx-key>
  <spx-key label="Execute" icon="execute" action="execute"></spx-key>
</spx-keys>
```

## Send it yourself

The elements send nothing. The button gives you `execute` once both presses have happened, and your code talks to the craft.

```js
document.querySelector('#pointing').addEventListener('execute', () => craft.send('far-field-pointing'));
```

## Stop something that is running

A halt works the same way and has a red outline. Its words repeat the words of the command, so the verb is the only difference.

```html
<spx-button kind="command">Initiate suit leak check</spx-button>
<spx-button kind="halt">Halt suit leak check</spx-button>
```

## Get it right

- Put the pair of keys on every screen that has a command, or on the console under it. Without an Execute key nothing can be sent.
- Put the button near the top of the screen, away from the bar and from whatever gets pressed often. SpaceX did that [so that a press was always intentional](../EVIDENCE.md#what-spacex-has-said).
- Leave out the "Are you sure?" dialog. People answer it without reading.
- When what the command is about changes while it waits, set `armed` to false, so nobody executes the new one with the old press.
