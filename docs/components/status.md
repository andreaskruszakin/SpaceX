---
title: Status
group: Messages
order: 1
elements: qd-status
related: column, timeline, alert
---

What a phase or a procedure is doing, in one word with its glyph, and the time it has left.

## Use it for

- The state in the corner of a `qd-column`, or the line over a procedure's title.

## Use something else when

- Something is wrong. Use `qd-alert`.
- It is one phase among others. Set `state` on `qd-phase`.

## Examples

### Beside a title, and over one

```html
<qd-status state="running" seconds="1377"></qd-status>
<qd-status state="done"></qd-status>
<qd-status look="line" state="running" label="Section 2: in progress"></qd-status>
```

## Right and wrong

```html right
<qd-status state="running" seconds="1377"></qd-status>
```

```html wrong
<qd-status state="loading"></qd-status>
```

`loading` is no state. A phase is `running`, `waiting`, `manual`, `done` or `pending`.

## Accessibility

Read as the word, then the time left in words.

## Where it comes from

`discovery7`: RUNNING in bold capitals with a ring glyph, 00:22:57 under it. `discovery1` for the blue line.
