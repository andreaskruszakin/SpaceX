---
title: Readout
group: Values
order: 1
elements: qd-readout
related: clock, gauge, strip
---

A label over a value. The value is a number with its unit, or a few words.

## Use it for

- Any single value someone reads: altitude, a phase, a mode.

## Use something else when

- The value has limits that matter. Use `qd-gauge`, which colors itself.
- The value is a share of something full. Use `qd-level`.
- The value is a time. Use `qd-clock`.

## Examples

### The six sizes

`fine` is for the bar and for chips, `label` for a chip whose value is no larger than its name, `readout` is telemetry, and `display` is for the numbers a whole screen is about.

```html
<qd-readout size="fine" label="Pointing mode" value="Sun + GEO"></qd-readout>
<qd-readout size="label" label="Camera" value="Map 2D"></qd-readout>
<qd-readout size="body" label="Next event" value="Trunk Jettison"></qd-readout>
<qd-readout size="heading" label="Target latitude" value="28° 15.00′ N"></qd-readout>
<qd-readout size="readout" label="Inertial velocity" value="7.69" unit="km/s"></qd-readout>
<qd-readout size="display" label="Main" value="100"></qd-readout>
```

### Off nominal, and out of date

```html
<qd-readout label="Cabin pressure" value="14.00" unit="psia" status="caution"></qd-readout>
<qd-readout label="Altitude" value="393.3" unit="km" stale></qd-readout>
```

## Right and wrong

```html right
<qd-readout label="Altitude" value="393.3" unit="km"></qd-readout>
```

A value that is fine is white, and its unit is set by `unit`.

```html wrong
<qd-readout label="Altitude" value="393.3 km" status="good"></qd-readout>
```

`good` is no status, and a unit typed into the value is set too large. Green means an error inside its limit, so a healthy number stays white.

## Accessibility

Label, value and unit are read as one phrase. A caution, a degraded system or a warning adds that word, and a stale value adds "not updating", so color never carries the state alone.

## Where it comes from

`discovery7`, where 35 strings gave the seven sizes. NASA-STD-3001 F.5.6 asks for a unit on every value.
