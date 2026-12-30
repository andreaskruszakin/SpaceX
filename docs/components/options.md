---
title: Options
group: Controls
order: 2
elements: qd-options, qd-option
children: qd-options > qd-option 2-6
related: stepper, tray
---

Pick one of a few, all of them in view. The one that is on turns white, so the setting reads from across the cabin.

## Use it for

- Two to six choices where exactly one is on: high, medium, low, off.

## Use something else when

- The choice is a number on a scale. Use `qd-stepper`.
- It moves to another section. Use `qd-dock`.
- There are seven choices or more. Split them, because a list that scrolls hides its own answer.

## Examples

### Stacked, and side by side

```html
<qd-options label="Cabin" value="high">
  <qd-option value="high">High</qd-option>
  <qd-option value="medium">Medium</qd-option>
  <qd-option value="low">Low</qd-option>
  <qd-option value="off">Off</qd-option>
</qd-options>
<qd-options label="Units" value="metric" layout="row">
  <qd-option value="metric">Metric</qd-option>
  <qd-option value="imperial">Imperial</qd-option>
</qd-options>
```

## Right and wrong

```html right
<qd-options label="Lower area" value="off"><qd-option value="low">Low</qd-option><qd-option value="off">Off</qd-option></qd-options>
```

```html wrong
<qd-options label="Lower area"><qd-option value="low">Low</qd-option></qd-options>
```

One option is no choice. For something that is on or off, write both.

## Accessibility

A radio group. Tab reaches the picked option, the arrow keys move and pick, Home and End go to the ends.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the option that is on, then out of the group |
| `↓`, `→` | Picks the next option, and the first after the last |
| `↑`, `←` | Picks the one before |
| `Home`, `End` | Picks the first or the last |

## Where it comes from

The cabin screen in `discovery7`: a box 200 px wide with rows 72 px high, the picked one white with dark text.
