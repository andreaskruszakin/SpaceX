---
title: Options
group: Controls
order: 2
elements: spx-options, spx-option
children: spx-options > spx-option 2-6
related: stepper, tray
---

Pick one of a few, all of them in view. The one that is on turns white, so the setting reads from across the cabin.

## Use it for

- Two to six choices where exactly one is on: high, medium, low, off.

## Use something else when

- The choice is a number on a scale. Use `spx-stepper`.
- It moves to another section. Use `spx-dock`.
- There are seven choices or more. Split them, because a list that scrolls hides its own answer.

## Examples

### Stacked, and side by side

```html
<spx-options label="Cabin" value="high">
  <spx-option value="high">High</spx-option>
  <spx-option value="medium">Medium</spx-option>
  <spx-option value="low">Low</spx-option>
  <spx-option value="off">Off</spx-option>
</spx-options>
<spx-options label="Units" value="metric" layout="row">
  <spx-option value="metric">Metric</spx-option>
  <spx-option value="imperial">Imperial</spx-option>
</spx-options>
```

## Right and wrong

```html right
<spx-options label="Lower area" value="off"><spx-option value="low">Low</spx-option><spx-option value="off">Off</spx-option></spx-options>
```

```html wrong
<spx-options label="Lower area"><spx-option value="low">Low</spx-option></spx-options>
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
