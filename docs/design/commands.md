# Commands

A command to the craft takes two actions: a press on the screen, then a press on Execute.

## Arm it, then execute it

1. A press on the button arms it. Nothing is sent.
2. The lamp over Execute lights, and the edge of the button fills for 30 seconds.
3. Execute makes the button emit `execute`. Your listener sends the command.

Cancel, a second press or 30 seconds without an answer lets it go.

```html
<spx-button id="leak-check" kind="command">Suit leak check</spx-button>
```

```js
document.querySelector('#leak-check').addEventListener('execute', () => craft.send('suit-leak-check'));
```

Put both keys on every screen that has a command, or on the console under it. Without Execute nothing is ever sent.

<details>
<summary>Events, and what else lets a command go</summary>

- The button emits `arm`, which you can refuse, and `disarm` when it lets go. `spx-armed` goes out on `document` with `detail.armed`.
- One command is armed at a time. Arming a second one releases the first.
- A command also lets go when it gets `disabled`, turns into another kind or leaves the page.
- Set `armed` to false yourself when what it is about has changed, such as the valve someone picked.
- Escape doesn't cancel, because people press it by reflex.

</details>

<details>
<summary>Who asks for two actions</summary>

Jeff Dexter of SpaceX, in 2020: "we have physical Execute and Cancel buttons on the control panel for most commands that you can initiate from the displays". NASA-STD-3001 F.4.3.2 asks for two independent actions for a critical command.

</details>

## One action or two

| What a press changes | Use | Actions |
| --- | --- | --- |
| The craft: attitude, engines, valves, pressure, a system on or off | `spx-button kind="command"`, then `spx-key action="execute"` | Two |
| The same, to stop something that runs | `spx-button kind="halt"`, then `spx-key action="execute"` | Two |
| The cabin: light, sound, brightness | `spx-options` or `spx-stepper` | One |
| The settings of the view | `spx-button kind="pill"` | One |
| Anything else on the screen | `spx-button` | One |

`outline`, `command`, `halt` and `pill` are all the kinds. There is no `primary`, `secondary` or `danger`.

## Name the action, and ask nothing

Never use "Are you sure?" as the second action. People stop reading it.

## Keys for when no screen works

| What it does | Use |
| --- | --- |
| It can be undone | `spx-key` |
| It can't be undone | `spx-key` inside `spx-guard` |
| It is the last resort | `spx-handle`, one per console |

## Near the top, away from the bar

Keep a command out of the path of a finger. In a procedure, put it under the step that asks for it.

## Refuse a change

Call `preventDefault()` on `update` to keep the old value, for instance until the craft confirms the new one.

```js
stepper.addEventListener('update', (event) => {
  if (!link.up) event.preventDefault();
});
```

<details>
<summary>Which elements emit it</summary>

`spx-stepper`, `spx-options`, `spx-bar`, `spx-dock`, `spx-timeline`, `spx-seats` and `spx-guard` emit `update` before they change. `spx-globe` emits it after it was turned, so there is nothing to refuse.

</details>
