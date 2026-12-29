---
title: Panel and row
group: Screen
order: 4
elements: qd-panel, qd-row
related: column, step, section
---

A lighter ground for rows that belong together. A row joins a condition to its answer with a dotted leader, so the eye doesn't slip a line.

## Use it for

- Conditions and what the craft does about each.
- A short list of things to get ready, with when to do each.

## Use something else when

- The rows are instructions in order. Use `qd-step`.
- The rows compare an expected value with a live one. Use `qd-check`.
- The group sits in the narrow column beside the Forward View. Use `qd-section`, which has no ground.

## Examples

### The three kinds

`kind` picks the color of the glyph. The glyph is the same in all three, so the title has to say what the panel is about.

```html
<qd-panel kind="interrupt" heading="Crew Interrupt Conditions">
  <qd-row label="30° sustained attitude error" value="FAR FIELD POINTING"></qd-row>
</qd-panel>
<qd-panel kind="preparation" heading="Crew Deorbit Preparation">
  <qd-row label="Deorbit, entry, and landing Go/No-Go" value="Acknowledge"></qd-row>
</qd-panel>
<qd-panel kind="emergency" heading="No Trunk Separation">
  <qd-row label="Trunk still attached at T−10 min" value="Begin procedure 4.810"></qd-row>
</qd-panel>
```

### The same heading, more urgent

`status` overrides the color. The interrupt conditions are yellow while coasting and red right before the burn.

```html
<qd-panel kind="interrupt" status="warning" heading="Crew Interrupt Conditions">
  <qd-row label="600°/m attitude rate" value="FAR FIELD POINTING"></qd-row>
</qd-panel>
```

### An answer longer than the row

It takes the line under the dots, still against the right edge.

```html
<div style="width: calc(668 * var(--qd-u))">
  <qd-panel kind="preparation" heading="Slew for Deorbit Burn">
    <qd-row label="FC states" value="Deorbit Burn Slew, Deorbit Burn Prep, Deorbit Burn Settle"></qd-row>
  </qd-panel>
</div>
```

### Something other than rows

A row brings its own space. Anything else starts right under the line, so give it room of its own.

```html
<qd-panel heading="Tank 3">
  <div style="display: grid; gap: calc(var(--qd-space-inset) * var(--qd-u)); padding-top: calc(var(--qd-space-panel) * var(--qd-u))">
    <qd-level label="Level" value="18" caution-low="30" warning-low="15"></qd-level>
    <qd-level label="Reserve" value="64"></qd-level>
  </div>
</qd-panel>
```

## Right and wrong

```html right
<qd-panel heading="Slew for Deorbit Burn"><qd-row label="Maximum attitude rate" value="150°/m"></qd-row></qd-panel>
```

Leave `kind` off when the heading announces nothing special.

```html wrong
<qd-panel kind="info" heading="Slew for Deorbit Burn"><qd-row label="Maximum attitude rate" value="150°/m"></qd-row></qd-panel>
```

The kinds are `interrupt`, `preparation` and `emergency`. There are no others.

## Accessibility

The heading is announced at level 3. Set `heading-level` when your page needs another. The glyph beside it is decoration, because the heading already says what it announces.

## Where it comes from

`discovery7`: panels 668 px wide, 16 px apart, rows 40 px apart at 20 px type, a 2 px rule under a 24 px title. `discovery10` shows the same interrupt heading in red.
