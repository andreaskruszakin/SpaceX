# Commands

A press on a screen can be an accident. A press on a screen followed by a press on a key is a decision. Jeff Dexter of SpaceX, in 2020: "we have physical Execute and Cancel buttons on the control panel for most commands that you can initiate from the displays". NASA-STD-3001 F.4.3.2 asks for the same thing: two independent actions for a critical command.

## What needs two actions

```text
What does pressing it change?
├── The craft: attitude, engines, valves, pressure, a system on or off
│   ├── It stops something running  → qd-button kind="halt",    then qd-key action="execute"
│   └── Otherwise                   → qd-button kind="command", then qd-key action="execute"
├── The cabin: light, sound, a display's brightness
│   └── One action                  → qd-options or qd-stepper
├── Only what the screen shows
│   ├── The settings of the view    → qd-button kind="pill"
│   └── Otherwise                   → qd-button
└── It has to work when no screen does
    ├── It can be undone            → qd-key
    ├── It can't be undone          → qd-key inside qd-guard
    └── The last resort             → qd-handle, one per console
```

`outline`, `command`, `halt` and `pill` are the kinds of button. There is no `primary`, `secondary` or `danger`.

```html
<!-- Correct -->
<qd-button id="leak-check" kind="command">Initiate suit leak check</qd-button>

<!-- Incorrect: one press acts, and a dialog asks a question nobody reads the third time -->
<qd-button onclick="confirm('Are you sure?') && start()">Start</qd-button>
```

## How the two steps run

1. The button is pressed. It emits `arm`, which you can refuse, and then waits. `qd-armed` goes out on `document` with `detail.armed`.
2. The lamp over Execute lights. Nothing has been sent.
3. Execute is pressed, and the button emits `execute`. The element has sent nothing itself: your listener does that, as below. Without one, nothing happens.
4. Cancel, a second press on the button, or 30 seconds without an answer lets it go: the button emits `disarm`.

```js
document.querySelector('#leak-check').addEventListener('execute', () => craft.send('suit-leak-check'));
```

- One command waits at a time. Arming a second one releases the first.
- A command that is switched off with `disabled`, turned into another kind or taken off the page lets go too. When what it is about has changed, such as the valve someone picked, set `armed` to false yourself, so nobody executes the new one with the old press.
- Escape doesn't cancel. It is the key people hit by reflex, and a command should end because someone meant it to.
- A page without a `qd-key action="execute"` can never send. Put the pair on every screen that has a command, or on the console under it.

## Every change can be refused

`qd-stepper`, `qd-options`, `qd-bar`, `qd-dock`, `qd-timeline`, `qd-seats` and `qd-guard` emit `update` before they change. Call `preventDefault()` to keep the old value, for instance until the craft confirms the new one. `qd-globe` emits `update` after it was turned, since there is nothing to refuse.

```js
stepper.addEventListener('update', (event) => {
  if (!link.up) event.preventDefault();
});
```

## Where a command goes

Near the top, away from the bar and out of the path of a finger. In a procedure it stands under the step that asks for it.
