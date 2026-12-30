---
title: Dialog
group: Messages
order: 3
elements: spx-dialog
related: display, alert
---

A message that takes over one screen. It stops at that screen's edge, because three people share three screens and a question for one must not lock the other two.

## Use it for

- The end of a procedure, and a question the crew must answer before going on.

## Use something else when

- The crew can carry on without answering. Use `spx-alert`.
- It confirms a command. `kind="command"` already asks twice.

## Examples

### A procedure is complete

```html
<div style="position: relative; height: calc(520 * var(--spx-u))">
  <spx-dialog open heading="4.011 - Suit Leak Check" eyebrow="ECLSS" state="Procedure complete">
    Crew can open their visors if desired but must not open zippers or disconnect umbilical.
    <spx-button slot="actions" icon="check" label="Close"></spx-button>
  </spx-dialog>
</div>
```

It grows out of what had focus when it opened, and goes back there when it closes. The screen behind it answers as soon as it starts to close.

## Right and wrong

```html right
<div style="position: relative; height: calc(520 * var(--spx-u))"><spx-dialog open heading="Trunk jettison" state="Complete"><spx-button slot="actions">Next phase</spx-button></spx-dialog></div>
```

It fills the nearest positioned box. A `spx-display` is one.

```html wrong
<div style="position: relative; height: calc(520 * var(--spx-u))"><spx-dialog open size="large" heading="Trunk jettison" state="Complete"></spx-dialog></div>
```

A dialog has one size, and without an action nobody can leave it by touch.

## Accessibility

Focus moves in when it opens and goes back when it closes, unless the person has moved on to another screen. Everything beside it is `inert` meanwhile. With two open on one screen only the newer one answers. Escape sends `dismiss`.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes between the controls of the dialog and the other displays. What it covers is passed over |
| `Escape` | Sends `dismiss`, then closes it unless you cancel that |

## Where it comes from

The middle screen of `discovery3`.
