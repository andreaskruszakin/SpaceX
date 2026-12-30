---
title: Panel and row
group: Screen
order: 4
elements: spx-panel, spx-row
related: column, step, section
---

A lighter ground for rows that belong together. A row joins a condition to its answer with a dotted leader, so the eye doesn't slip a line.

## Use it for

- Conditions and what the craft does about each.
- A short list of things to get ready, with when to do each.

## Use something else when

- The rows are instructions in order. Use `spx-step`.
- The rows compare an expected value with a live one. Use `spx-check`.
- The group sits in the narrow column beside the Forward View. Use `spx-section`, which has no ground.

## Examples

### The three kinds

`kind` picks the color of the glyph. The glyph is the same in all three, so the title has to say what the panel is about.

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

`status` overrides the color. The interrupt conditions are yellow while coasting and red right before the burn.

```html
<spx-panel kind="interrupt" status="warning" heading="Crew Interrupt Conditions">
  <spx-row label="600°/m attitude rate" value="FAR FIELD POINTING"></spx-row>
</spx-panel>
```

### An answer longer than the row

It takes the line under the dots, still against the right edge.

```html
<div style="width: calc(668 * var(--spx-u))">
  <spx-panel kind="preparation" heading="Slew for Deorbit Burn">
    <spx-row label="FC states" value="Deorbit Burn Slew, Deorbit Burn Prep, Deorbit Burn Settle"></spx-row>
  </spx-panel>
</div>
```

### Something other than rows

A row brings its own space. Anything else starts right under the line, so give it room of its own.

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

Leave `kind` off when the heading announces nothing special.

```html wrong
<spx-panel kind="info" heading="Slew for Deorbit Burn"><spx-row label="Maximum attitude rate" value="150°/m"></spx-row></spx-panel>
```

The kinds are `interrupt`, `preparation` and `emergency`. There are no others.

## Accessibility

The heading is announced at level 3. Set `heading-level` when your page needs another. The glyph beside it is decoration, because the heading already says what it announces.

## Where it comes from

`discovery7`: panels 668 px wide, 16 px apart, rows 40 px apart at 20 px type, a 2 px rule under a 24 px title. `discovery10` shows the same interrupt heading in red.
