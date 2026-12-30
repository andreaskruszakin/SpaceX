---
title: Button
group: Controls
order: 1
elements: spx-button
related: keys, options, dialog
---

Something to press. A command to the craft is a kind of its own: pressing it only arms it, and nothing is sent until someone presses Execute.

## Use it for

- `outline`, the default: works on the screen itself, such as reset, back or close.
- `command`: anything that reaches the craft. Four dots, and it waits for Execute.
- `halt`: stops something that is running. Red outline, and it waits for Execute.
- `pill`: opens the settings of what is on the screen.

## Use something else when

- It must work when the screens don't. Use `spx-key`.
- It picks one of a few settings. Use `spx-options`.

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
<spx-button>Reset</spx-button>
<spx-button kind="command">Initiate suit leak check</spx-button>
<spx-button kind="halt">Halt suit leak check</spx-button>
<spx-button kind="pill" icon="minus">Settings</spx-button>
```

### A command and the keys that answer it

Arm it, then press Execute. Cancel, a second press on the button or 30 seconds without an answer lets it go. So does hiding the button, or whatever it stands in: nobody sends what they can't see.

```html
<spx-button kind="command">Far field pointing</spx-button>
<spx-keys label="Answer" columns="2" lip="red">
  <spx-key label="Cancel" icon="cancel" action="cancel"></spx-key>
  <spx-key label="Execute" icon="execute" action="execute"></spx-key>
</spx-keys>
```

### While the craft carries it out

Set `running` once you have sent the command. The four dots become a blue ring, and the button takes no press. When the craft reports back, take it off, or put the next command there: on the film of a docking HOLD turns into RESUME.

```html
<spx-button kind="command" running>Hold</spx-button>
<spx-button kind="command">Resume</spx-button>
```

### Only a glyph

```html
<spx-button icon="back" label="Previous phase"></spx-button>
<spx-button icon="read-only" label="Enter read-only" caption="Enter read-only"></spx-button>
```

## Right and wrong

```html right
<spx-button kind="command">Initiate suit leak check</spx-button>
```

The words say what happens.

```html wrong
<spx-button kind="danger">OK</spx-button>
```

`danger` is no kind, and "OK" agrees to something nobody can read on the button.

## Accessibility

A native button. `label` names one that has only a glyph. When a command arms, a live region says "Armed. Press Execute to send, or Cancel." While it is `running` the region says "Being carried out", and the button keeps its focus. Enter held down counts as one press.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes to the next or the previous control |
| `Enter`, `Space` | Presses it. A command or a halt is armed, and a second press lets it go |

## Where it comes from

`discovery1` for the command and the halt, `discovery7` for the pill and the square ones. Jeff Dexter of SpaceX, in 2020: "we have physical Execute and Cancel buttons on the control panel for most commands that you can initiate from the displays". How an armed button looks is ours, because no frame shows one. The blue ring of a running one is in Mielke's film of a docking.
