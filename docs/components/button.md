---
title: Button
group: Controls
order: 1
elements: qd-button
related: keys, options, dialog
---

Something to press. A command to the craft is a kind of its own: pressing it only arms it, and nothing is sent until someone presses Execute.

## Use it for

- `outline`, the default: works on the screen itself, such as reset, back or close.
- `command`: anything that reaches the craft. Four dots, and it waits for Execute.
- `halt`: stops something that is running. Red outline, and it waits for Execute.
- `pill`: opens the settings of what is on the screen.

## Use something else when

- It must work when the screens don't. Use `qd-key`.
- It picks one of a few settings. Use `qd-options`.

```text
Does it change what the craft does?
├── Yes
│   ├── Does it stop something that is running?  → kind="halt"
│   └── Otherwise                                → kind="command"
└── No
    ├── Does it open settings for the view?      → kind="pill"
    └── Otherwise                                → kind="outline"
```

## Examples

### The four kinds

```html
<qd-button>Reset</qd-button>
<qd-button kind="command">Initiate suit leak check</qd-button>
<qd-button kind="halt">Halt suit leak check</qd-button>
<qd-button kind="pill" icon="minus">Settings</qd-button>
```

### A command and the keys that answer it

Arm it, then press Execute. Cancel, a second press on the button or 30 seconds without an answer lets it go.

```html
<qd-button kind="command">Far field pointing</qd-button>
<qd-keys label="Answer" columns="2">
  <qd-key label="Cancel" icon="cancel" action="cancel"></qd-key>
  <qd-key label="Execute" icon="execute" action="execute"></qd-key>
</qd-keys>
```

### Only a glyph

```html
<qd-button icon="back" label="Previous phase"></qd-button>
<qd-button icon="read-only" label="Enter read-only" caption="Enter read-only"></qd-button>
```

## Right and wrong

```html right
<qd-button kind="command">Initiate suit leak check</qd-button>
```

The words say what happens.

```html wrong
<qd-button kind="danger">OK</qd-button>
```

`danger` is no kind, and "OK" agrees to something nobody can read on the button.

## Accessibility

A native button. `label` names one that has only a glyph. When a command arms, a live region says "Armed. Press Execute to send, or Cancel." Enter held down counts as one press.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes to the next or the previous control |
| `Enter`, `Space` | Presses it. A command or a halt is armed, and a second press lets it go |

## Where it comes from

`discovery1` for the command and the halt, `discovery7` for the pill and the square ones. Jeff Dexter of SpaceX, in 2020: "we have physical Execute and Cancel buttons on the control panel for most commands that you can initiate from the displays". How an armed button looks is ours, because no frame shows one.
