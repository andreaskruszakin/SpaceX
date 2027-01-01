---
title: Panel and row
group: Screen
order: 4
elements: spx-panel, spx-row
related: column, step, section
---

Rows that belong together, on a lighter ground. Dots lead from each condition to its answer.

## Use it for

- Conditions, and what the craft does about each.
- Things to get ready, and when.

## Use something else when

- The rows are instructions in order. Use `spx-step`.
- Each row checks a live value. Use `spx-check`.
- The group sits in a narrow side column. Use `spx-section`, which has no ground.

## Examples

### The three kinds

`kind` colors the glyph. Say in the heading what the panel is about.

```html
<spx-panel kind="interrupt" heading="Crew Interrupt Conditions">
  <spx-row label="30° sustained attitude error" value="FAR FIELD POINTING"></spx-row>
</spx-panel>
<spx-panel kind="preparation" heading="Crew Deorbit Preparation">
  <spx-row label="Deorbit, entry, and landing Go/No-Go" value="Acknowledge"></spx-row>
</spx-panel>
<spx-panel kind="emergency" heading="No Trunk Separation">
  <spx-row label="Trunk still attached at T−10 min" value="Begin procedure 4.810"></spx-row>
</spx-panel>
```

### The same heading, more urgent

`status` overrides the color.

```html
<spx-panel kind="interrupt" status="warning" heading="Crew Interrupt Conditions">
  <spx-row label="600°/m attitude rate" value="FAR FIELD POINTING"></spx-row>
</spx-panel>
```

### An answer longer than the row

```html
<div style="width: calc(668 * var(--spx-u))">
  <spx-panel kind="preparation" heading="Slew for Deorbit Burn">
    <spx-row label="FC states" value="Deorbit Burn Slew, Deorbit Burn Prep, Deorbit Burn Settle"></spx-row>
  </spx-panel>
</div>
```

### Something other than rows

Rows bring their own space. Give anything else a `padding-top`.

```html
<spx-panel heading="Tank 3">
  <div style="display: grid; gap: calc(var(--spx-space-inset) * var(--spx-u)); padding-top: calc(var(--spx-space-panel) * var(--spx-u))">
    <spx-level label="Level" value="18" caution-low="30" warning-low="15"></spx-level>
    <spx-level label="Reserve" value="64"></spx-level>
  </div>
</spx-panel>
```

## Right and wrong

```html right
<spx-panel heading="Slew for Deorbit Burn"><spx-row label="Maximum attitude rate" value="150°/m"></spx-row></spx-panel>
```

Leave `kind` off an ordinary panel.

```html wrong
<spx-panel kind="info" heading="Slew for Deorbit Burn"><spx-row label="Maximum attitude rate" value="150°/m"></spx-row></spx-panel>
```

The kinds are `interrupt`, `preparation` and `emergency`.

## Accessibility

The heading is announced at level 3. Set `heading-level` when your page needs another. The glyph beside it is decoration.

## Where it comes from

`discovery7`: panels 668 px wide, 16 px apart, rows 40 px apart at 20 px type, a 2 px rule under a 24 px title. The interrupt conditions are yellow while coasting and red right before the burn. `discovery10` shows them in red.
