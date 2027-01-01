---
title: Forward view
group: Flight instruments
order: 1
elements: spx-forward-view
related: docking-camera, attitude-ball, thrusters, docking-ring, engines, tape, gauge, chip
---

The view out of the front. Green is the error, blue is its rate, white is the attitude.

## Use it for

- Flying by hand, or watching the craft fly itself.

## Use something else when

- You need the attitude beside other things. Use `spx-attitude-ball`.
- You need the place over the Earth. Use `spx-globe`.

## Examples

### Turning towards a burn

The arc beside the yaw is yellow, because 123.4° a minute is past `caution-rate`.

```html
<spx-forward-view pitch="5.9" yaw="-48" roll="4.3" pitch-error="-1" yaw-error="8" roll-error="-0.6"
  pitch-rate="-7.6" yaw-rate="123.4" roll-rate="-6.2" target-right="12.2" target-up="-1.7">
  <spx-gauge slot="top-left" look="well" label="Acceleration" unit="g" value="0" max="8"></spx-gauge>
  <spx-thrusters slot="top-right" firing="a1 c1"></spx-thrusters>
  <spx-attitude-ball slot="bottom-left" pitch="5.9" yaw="-48" roll="4.3" pitch-error="-1" yaw-error="8"></spx-attitude-ball>
  <spx-docking-ring slot="bottom-right"></spx-docking-ring>
  <spx-chip slot="mode">Local Pitch Mode</spx-chip>
</spx-forward-view>
```

### At a docking

The port is an [`spx-docking-camera`](docking-camera.md).

```html
<spx-forward-view zoom="2" pitch="-0.1" yaw="0.4" pitch-error="0.1" yaw-error="-0.4" pitch-rate="0.4" yaw-rate="-1.6"
  range="4.75" second-range="4.80" range-rate="-0.08" second-range-rate="-0.08" target-right="0.3" target-up="-0.4" sun-right="5" sun-up="6">
  <spx-docking-camera slot="camera" range="4.75" pitch="-0.1" yaw="0.4" marks="guides"></spx-docking-camera>
</spx-forward-view>
```

### On the way up

`waist` makes room for a [tape](tape.md) on each side.

```html
<spx-forward-view waist pitch="41.7" yaw="-11.3" roll="-176.8" pitch-error="0.2" yaw-error="-0.1" roll-error="0.5"
  pitch-rate="-0.7" yaw-rate="-0.6" roll-rate="-0.2" target-right="-5" target-up="12" sun-right="20" sun-up="29">
  <spx-tape slot="left" label="Velocity" value="1256" unit="m/s" step="100"></spx-tape>
  <spx-tape slot="right" label="Altitude" value="48.37" unit="km" step="1" digits="2"></spx-tape>
  <spx-engines slot="bottom-right" firing="all"></spx-engines>
</spx-forward-view>
```

### On target

At a docking, steer until the blue ring lies over the port.

```html
<spx-forward-view pitch="0.1" yaw="0" roll="-0.1" target-right="0" target-up="0"></spx-forward-view>
```

## Right and wrong

```html right
<spx-forward-view yaw-error="8" yaw-rate="123.4"></spx-forward-view>
```

Errors are degrees. Rates are degrees a minute.

```html wrong
<spx-forward-view yaw-error="8" yaw-rate="2.06" rate-unit="deg/s"></spx-forward-view>
```

The unit can't be changed.

## Accessibility

One image with a full sentence for a name: the attitude, the errors and the rates on all three axes. Set the attributes from telemetry at most a few times a second when a screen reader has to follow.

## Where it comes from

`discovery9` and `discovery16`. The scales, the target and the green mark all fit one pinhole camera with a focal length of 1650 display px. The ring is 600 px across, and the field around it 1280 by 960. [EVIDENCE.md](../EVIDENCE.md#the-forward-view-is-a-camera) shows the readings and the errors. The distance, the sun and `zoom` come from Mielke's film of a docking. `waist` comes from [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg), where the field is 70 px narrower on each side. That photograph has a faint rounded diamond round the middle as well. We draw it and don't know what it means.

The photographs show rates in °/m. The public docking simulator shows degrees a second.
