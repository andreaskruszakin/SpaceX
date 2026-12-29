---
title: Note
group: Procedures
order: 3
elements: qd-note
related: step, alert
---

Something to know before acting, beside the step it belongs to.

## Use it for

- `caution`: this can damage something or spoil a result.
- `warning`: this can hurt someone.
- `note`: this helps, and nothing breaks without it.

## Use something else when

- It has already happened. Use `qd-alert`.
- It is part of what to do. Write it in the `qd-step`.

## Examples

### The three kinds

```html
<qd-note>It is critical to remain still during final 15 seconds of leak check to ensure accurate automated evaluation of suit delta pressure values.</qd-note>
<qd-note kind="warning">Keep hands clear of the hatch while it closes. It doesn't stop for a hand.</qd-note>
<qd-note kind="note">The check takes about four minutes.</qd-note>
```

## Right and wrong

```html right
<qd-note>Keep still for the last 15 seconds, or the pressure reading is wrong and the check starts over.</qd-note>
```

Say what to do and why.

```html wrong
<qd-note kind="important">Please note that care should be taken.</qd-note>
```

`important` is no kind, and the sentence names no action.

## Accessibility

The kind is the first word of the text, so it is read before the sentence.

## Where it comes from

The caution beside step 2.3 in `discovery1`: 449 px wide, a yellow bar at its left edge. `warning` and `note` are ours.
