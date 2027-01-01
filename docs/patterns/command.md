---
title: Send a command
order: 1
elements: spx-button, spx-keys, spx-key, spx-dialog
---

The first press arms the command. A second press, on the Execute key, sends it.

## Put the button and the keys apart

The button goes on the screen and the keys on the panel under it, so one slip can't press both.

```html
<spx-button id="pointing" kind="command">Far field pointing</spx-button>
<spx-keys label="Answer" columns="2" lip="red">
  <spx-key label="Cancel" icon="cancel" action="cancel"></spx-key>
  <spx-key label="Execute" icon="execute" action="execute"></spx-key>
</spx-keys>
```

<details>
<summary>What counts as a command</summary>

Anything that changes the craft: attitude, engines, valves, pressure, a system on or off.

</details>

## Send it yourself

The elements send nothing. The button fires `execute` after both presses.

```js
document.querySelector('#pointing').addEventListener('execute', () => craft.send('far-field-pointing'));
```

## Stop it with the same words

Change only the verb. `halt` gives the button a red outline.

```html
<spx-button kind="command">Initiate suit leak check</spx-button>
<spx-button kind="halt">Halt suit leak check</spx-button>
```

## Place the button near the top

Keep it away from the bar. SpaceX did that so [a press was always intentional](../EVIDENCE.md#what-spacex-has-said).

## Get it right

- Every screen with a command needs an Execute key, on it or on the console under it.
- Leave out the "Are you sure?" dialog. People answer it without reading.
- Set `armed` to false when the command's subject changes, so an old press can't send the new one.
