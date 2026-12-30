---
title: Section
group: Screen
order: 5
elements: spx-section
related: panel, tray
---

A capital heading with a rule under it, and whatever belongs to it. The column beside the Forward View is made of these.

## Use it for

- Groups in a narrow side column, where a filled panel would be too heavy.

## Use something else when

- The group is the main content of the screen. Use `spx-panel`.
- The group is a set of controls along the bottom. Use `spx-tray`.

## Examples

### Commands and alerts

An empty section stays with its heading. Nothing under "Alert activity" is good news, and hiding the section would hide that.

```html
<div style="width: calc(298 * var(--spx-u)); display: grid; gap: calc(28 * var(--spx-u))">
  <spx-section heading="Flight commands"><spx-button kind="command">Far field pointing</spx-button></spx-section>
  <spx-section heading="Alert activity"></spx-section>
</div>
```

## Right and wrong

```html right
<spx-section heading="Alert activity"></spx-section>
```

```html wrong
<spx-section heading="Alert activity">No alerts right now, you're all set!</spx-section>
```

A quiet screen says that by staying quiet.

## Accessibility

The heading is announced at level 3. Set `heading-level` when your page needs another. CSS sets the capitals, so a screen reader hears words and not letters.

## Where it comes from

The Forward View's side column in `discovery9` and `discovery16`: "Flight commands" and "Alert activity", 282 px wide.
