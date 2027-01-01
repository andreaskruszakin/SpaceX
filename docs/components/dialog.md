---
title: Dialog
group: Messages
order: 3
elements: spx-dialog
related: display, alert
---

A message that covers one screen. The other screens still work.

## Use it for

- The end of a procedure, or a question the crew must answer.

## Use something else when

- The crew can carry on without answering. Use `spx-alert`.
- It confirms a command. Use `spx-button` with `kind="command"`, which takes two presses.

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

## Right and wrong

```html right
<div style="position: relative; height: calc(520 * var(--spx-u))"><spx-dialog open heading="Trunk jettison" state="Complete"><spx-button slot="actions">Next phase</spx-button></spx-dialog></div>
```

It fills the nearest positioned box, such as a `spx-display`.

```html wrong
<div style="position: relative; height: calc(520 * var(--spx-u))"><spx-dialog open size="large" heading="Trunk jettison" state="Complete"></spx-dialog></div>
```

There is no `size`, and without an action nobody can close it by touch.

## Accessibility

It opens out of the element that had focus, and focus moves in. Both go back there when it closes, unless the person has moved on to another screen. What it covers is `inert` while it is open, and answers again as soon as it starts to close. With two open on one screen only the newer one answers. Escape sends `dismiss`.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes between the controls of the dialog and the other displays. What it covers is passed over |
| `Escape` | Sends `dismiss`, then closes it unless you cancel that |

## Where it comes from

The middle screen of `discovery3`. It stops at the screen's edge because three people share three screens, and a question for one must not lock the other two.
