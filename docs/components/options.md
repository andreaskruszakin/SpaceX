---
title: Options
group: Controls
order: 2
elements: spx-options, spx-option
children: spx-options > spx-option 2-6
related: stepper, tray
---

One setting with all its choices in view. The chosen one is white.

## Use it for

- One setting with two to six fixed choices.

## Use something else when

- The choice is a number on a scale. Use `spx-stepper`.
- It moves to another section. Use `spx-dock`.
- There are seven choices or more. Split them.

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

A setting that is on or off needs both options.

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

The cabin screen in `discovery7`: a box 200 px wide with rows 72 px high, the picked one white with dark text. A list of seven or more would have to scroll, and the chosen one could be out of view.
