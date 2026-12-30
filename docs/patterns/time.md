---
title: Count down to an event
order: 5
elements: spx-clock, spx-timeline, spx-bar
---

Three questions: how long until it happens, what comes after that, and what the craft will do by itself.

## How long

`T−` before the event and `T+` after it. The clock counts by itself once it is `running`.

```html
<spx-clock label="Splashdown time" seconds="-5091" running></spx-clock>
<spx-clock label="Time in phase" seconds="1377" mode="duration" size="body"></spx-clock>
```

## What comes next

The timeline folds to a rail beside the screen and opens over it. Each phase carries its own share of time.

```html
<div style="width: calc(520 * var(--spx-u))">
  <spx-timeline value="coast" expanded>
    <spx-phase-group label="Nominal Timeline">
      <spx-phase value="depart" label="Depart 3 Burn" state="done"></spx-phase>
      <spx-phase value="coast" label="Coast to Trunk Jettison" state="running" progress="0.6" seconds="1377"></spx-phase>
      <spx-phase value="claw" label="Claw Separation Prep" progress="0" seconds="144"></spx-phase>
    </spx-phase-group>
  </spx-timeline>
</div>
```

## What happens by itself

`next` lights up the middle of the bar before the craft changes state on its own, and a screen reader hears it.

```html
<spx-bar value="orbit" next="Trunk Jettison and Deorbit Burn Enabled">
  <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
  <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
</spx-bar>
```

## Get it right

- One clock per screen counts to the event everybody waits for. The rest are small.
- Announce a change in words first, then let it happen.
