---
title: Forward view
group: Flight instruments
order: 1
elements: spx-forward-view
related: docking-camera, attitude-ball, thrusters, docking-ring, engines, tape, gauge, chip
---

The view out of the front, with the craft's attitude around it. Green is how far off you are, blue is how fast that is changing, white is where you are. When the green and the blue numbers are near zero there is nothing to do.

## Use it for

- Flying by hand, or watching the craft fly itself towards a target.

## Use something else when

- You need the attitude at a glance beside other things. Use `spx-attitude-ball`.
- You need where the craft is over the Earth. Use `spx-globe`.

## Examples

### Turning towards a burn

The yaw error is 8° and closing at 123.4° a minute, which is past `caution-rate`, so the arc on the right is yellow.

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

`zoom="2"` is for the last meters: a degree is twice as long and there is a figure every 2°. `range` and `range-rate` stand at the foot of the ring, each with a second sensor under it. The sun gets a mark of its own, because it blinds a camera. [`spx-docking-camera`](docking-camera.md) draws the port behind it all.

```html
<spx-forward-view zoom="2" pitch="-0.1" yaw="0.4" pitch-error="0.1" yaw-error="-0.4" pitch-rate="0.4" yaw-rate="-1.6"
  range="4.75" second-range="4.80" range-rate="-0.08" second-range-rate="-0.08" target-right="0.3" target-up="-0.4" sun-right="5" sun-up="6">
  <spx-docking-camera slot="camera" range="4.75" pitch="-0.1" yaw="0.4" marks="guides"></spx-docking-camera>
</spx-forward-view>
```

### On the way up

`waist` pulls the sides of the field in, and the slots `left` and `right` hold a [tape](tape.md) each: how fast, and how high.

```html
<spx-forward-view waist pitch="41.7" yaw="-11.3" roll="-178.8" pitch-error="0.2" yaw-error="-0.1" roll-error="0.5"
  pitch-rate="-0.7" yaw-rate="-0.6" roll-rate="-0.2" target-right="-5" target-up="12" sun-right="20" sun-up="29">
  <spx-tape slot="left" label="Velocity" value="1256" unit="m/s" step="100"></spx-tape>
  <spx-tape slot="right" label="Altitude" value="48.37" unit="km" step="1" digits="2"></spx-tape>
  <spx-engines slot="bottom-right" firing="all"></spx-engines>
</spx-forward-view>
```

### On target

The blue ring is where you are going. At a docking it is the way the craft is moving, so you steer until it lies over the port.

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

The unit can't be changed. The public docking simulator shows degrees a second, but the photographs of the flight display show °/m, and at a docking a tenth of a degree a second already matters.

## Accessibility

One image with a full sentence for a name: the attitude, the errors and the rates on all three axes. Set the attributes from telemetry at most a few times a second when a screen reader has to follow.

## Where it comes from

`discovery9` and `discovery16`. The scales, the target and the green mark all fit one pinhole camera with a focal length of 1650 display px. The ring is 600 px across, and the field around it 1280 by 960. [EVIDENCE.md](../EVIDENCE.md#the-forward-view-is-a-camera) shows the readings and the errors. The distance, the sun and `zoom` come from Mielke's film of a docking. `waist` comes from [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg), where the field is 70 px narrower on each side. That photograph has a faint rounded diamond round the middle as well. We draw it and don't know what it means.
