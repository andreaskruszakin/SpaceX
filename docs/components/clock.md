---
title: Clock
group: Values
order: 2
elements: qd-clock
related: readout, status, timeline
---

Time to an event, time since one, or how long something has left. It counts by itself while `running` is set.

## Use it for

- A countdown with T− in front, or T+ once the event has passed.
- A length of time under a state.

## Use something else when

- It is the time of day. Put the text in the `clock` slot of `qd-bar`. `zulu()` in `quietdark/flight` formats it.

## Examples

### Before, after and a plain length

```html
<qd-clock label="Splashdown time" seconds="-5091" running></qd-clock>
<qd-clock label="Since separation" seconds="312" running></qd-clock>
<qd-clock label="Time in phase" seconds="1377" mode="duration" size="body"></qd-clock>
```

## Right and wrong

```html right
<qd-clock label="Splashdown time" seconds="-5091"></qd-clock>
```

Leave `running` off when your own telemetry sets `seconds`. Two clocks counting the same second drift apart.

```html wrong
<qd-readout label="Splashdown time" value="T-01:24:51"></qd-readout>
```

A readout sets the T− bold and gives a screen reader "T hyphen zero one colon". The clock says "1 hour 24 minutes 51 seconds to go".

## Accessibility

A timer whose name is the time in words. Screen readers don't announce every second.

## Where it comes from

`discovery7`: T− in Lato Light at the same size as the digits, tabular figures. Under an hour the hours go, as "T−53:55" in `discovery10` shows.
