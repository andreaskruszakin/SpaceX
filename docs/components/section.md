---
title: Section
group: Screen
order: 5
elements: spx-section
related: panel, tray
---

A heading in capitals, a rule under it, and whatever belongs to it.

## Use it for

- Groups in a narrow side column.

## Use something else when

- The group is the main content. Use `spx-panel`.
- The controls sit along the bottom. Use `spx-tray`.

## Examples

### Commands and alerts

Keep an empty section on the screen. Nothing under "Alert activity" means no alerts.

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

Leave it empty when there are no alerts.

## Accessibility

The heading is announced at level 3. Set `heading-level` when your page needs another. CSS sets the capitals, so a screen reader says the words.

## Where it comes from

The Forward View's side column in `discovery9` and `discovery16`: "Flight commands" and "Alert activity", 282 px wide.
