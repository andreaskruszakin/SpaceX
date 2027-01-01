---
title: Count down to an event
order: 5
elements: spx-clock, spx-timeline, spx-bar
---

Show how long is left, what comes next and what the craft will do by itself.

## Count to the event

`T−` is before it and `T+` after it. With `running`, the clock counts by itself.

```html
<spx-clock label="Splashdown time" seconds="-5091" running></spx-clock>
<spx-clock label="Time in phase" seconds="1377" mode="duration" size="body"></spx-clock>
```

## Show what comes next

Without `expanded`, the timeline is a narrow rail beside the screen.

```html
<div style="width: calc(360 * var(--spx-u))">
  <spx-timeline value="coast" expanded>
    <spx-phase-group label="Nominal Timeline">
      <spx-phase value="depart" label="Depart 3 Burn" state="done"></spx-phase>
      <spx-phase value="coast" label="Coast to Trunk Jettison" state="running" progress="0.6" seconds="1377"></spx-phase>
      <spx-phase value="claw" label="Claw Separation Prep" progress="0" seconds="144"></spx-phase>
    </spx-phase-group>
  </spx-timeline>
</div>
```

## Announce what happens by itself

Set `next` before the craft changes state. It lights up the middle of the bar, and a screen reader says it.

```html
<spx-bar value="orbit" next="Trunk Jettison and Deorbit Burn Enabled">
  <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
  <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
</spx-bar>
```

## Make one clock the largest

It counts to the main event. Give the others `size="body"`.
