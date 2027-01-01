---
title: Check
group: Procedures
order: 2
elements: spx-check
related: step, panel
---

One value to verify. The dot fills when the value is what it should be.

## Use it for

- A condition in a step that the craft can read.

## Use something else when

- A person has to judge it. Write it as a `spx-step`.
- Nothing is expected of the value. Use `spx-readout`.

## Examples

### Not met, then met

Leave out `expected` when the sentence above already says it. The name is then bold.

```html
<spx-check label="Entry enabled" expected="True" value="False"></spx-check>
<spx-check label="Entry enabled" expected="True" value="True" met></spx-check>
<spx-check label="Seat 1 delta pressure" value="0.02" unit="psid"></spx-check>
```

### In a narrow column

`compact` puts what the value should be under its name.

```html
<div style="width: calc(262 * var(--spx-u))">
  <spx-check compact label="Closing speed" expected="0.05 to 0.10" value="0.07" unit="m/s" met></spx-check>
  <spx-check compact label="Side offset" expected="under 0.10" value="0.32" unit="m"></spx-check>
</div>
```

## Right and wrong

```html right
<spx-check label="Entry enabled" expected="True" value="False"></spx-check>
```

A value that isn't met yet keeps the color of the text.

```html wrong
<spx-check label="Entry enabled" expected="True" value="False" status="warning"></spx-check>
```

There is no `status`. If a value is still wrong after its time, raise a `spx-alert`.

## Accessibility

A group named by its label. It reads "expected True, now False, not met".

## Where it comes from

`discovery7`: the row for ENTRY ENABLED, with the label at x = 179, the expected value at 435, the live one at 590 and the dot at 792. `discovery1` for the rows of a leak check, 42 px apart.
