---
title: Forward view
group: Flight instruments
order: 1
elements: qd-forward-view
related: attitude-ball, thrusters, docking-ring, gauge, chip
---

The view out of the front, with the craft's attitude around it. Green is how far off you are, blue is how fast that is changing, white is where you are. When the green and the blue numbers are near zero there is nothing to do.

## Use it for

- Flying by hand, or watching the craft fly itself towards a target.

## Use something else when

- You need the attitude at a glance beside other things. Use `qd-attitude-ball`.
- You need where the craft is over the Earth. Use `qd-globe`.

## Examples

### Turning towards a burn

The yaw error is 8° and closing at 123.4° a minute, which is past `caution-rate`, so the arc on the right is yellow.

```html
<qd-forward-view pitch="5.9" yaw="-48" roll="4.3" pitch-error="-1" yaw-error="8" roll-error="-0.6"
  pitch-rate="-7.6" yaw-rate="123.4" roll-rate="-6.2" target-right="12.2" target-up="-1.7">
  <qd-gauge slot="top-left" look="well" label="Acceleration" unit="g" value="0" max="8"></qd-gauge>
  <qd-thrusters slot="top-right" firing="a1 c1"></qd-thrusters>
  <qd-attitude-ball slot="bottom-left" pitch="5.9" yaw="-48" roll="4.3" pitch-error="-1" yaw-error="8"></qd-attitude-ball>
  <qd-docking-ring slot="bottom-right"></qd-docking-ring>
  <qd-chip slot="mode">Local Pitch Mode</qd-chip>
</qd-forward-view>
```

### On target

```html
<qd-forward-view pitch="0.1" yaw="0" roll="-0.1" target-right="0" target-up="0"></qd-forward-view>
```

## Right and wrong

```html right
<qd-forward-view yaw-error="8" yaw-rate="123.4"></qd-forward-view>
```

Errors are degrees. Rates are degrees a minute.

```html wrong
<qd-forward-view yaw-error="8" yaw-rate="2.06" rate-unit="deg/s"></qd-forward-view>
```

The unit can't be changed. The public docking simulator shows degrees a second, but the photographs of the flight display show °/m, and at a docking a tenth of a degree a second already matters.

## Accessibility

One image with a full sentence for a name: the attitude, the errors and the rates on all three axes. Set the attributes from telemetry at most a few times a second when a screen reader has to follow.

## Where it comes from

`discovery9` and `discovery16`. The scales, the target and the green mark all fit one pinhole camera with a focal length of 1650 display px. The ring is 600 px across, and the field around it 1280 by 960. [EVIDENCE.md](../EVIDENCE.md#the-forward-view-is-a-camera) shows the readings and the errors.
