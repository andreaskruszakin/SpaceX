---
title: Docking hooks
group: Flight instruments
order: 4
elements: spx-docking-hooks
related: state-tile, docking-ring, docking-camera
---

The docking mechanism from the front, with a tile on each part that holds something: twelve hooks round the ring, a latch on each of the three petals, and the two umbilicals that carry power and data.

## Use it for

- A screen about the mechanism itself, where someone has to know which hook it is.

## Use something else when

- Someone is flying and only needs to know that the craft is held. Use `spx-docking-ring`, which counts the hooks and doesn't name them.
- The mechanism isn't this one. Use `spx-state-tile` for each of its facts.

## Examples

### Shut, caught and held

Hooks are `h1` to `h12`, clockwise from the top. Latches are `l1` to `l3` and umbilicals `u1` and `u2`. `hooks`, `latches`, `umbilicals` and `all` name a whole group.

```html
<spx-docking-hooks engaged="h2 h3 h6 h7 h10 h11 latches umbilicals"></spx-docking-hooks>
<spx-docking-hooks engaged="h2 h3 h6 h7 h10 h11 latches" moving="h1 h4 h5 h8 h9 h12"></spx-docking-hooks>
<spx-docking-hooks engaged="all"></spx-docking-hooks>
```

The first one is the photograph. SpaceX writes that [the hooks also hold the nosecone shut](https://ntrs.nasa.gov/citations/20205009766) on the way up and on the way home, and six of the twelve are closed there.

### One that can't be trusted

```html
<spx-docking-hooks engaged="all" wrong="h5"></spx-docking-hooks>
```

It happened to Crew-6 on 3 March 2023. A sensor on one of the twelve hooks failed, and the craft waited near the station until [a change to the software](https://www.cbsnews.com/news/spacex-crew-dragon-docks-space-station-four-man-crew-six-month-stay/) let it go on without that sensor.

## Right and wrong

```html right
<spx-docking-hooks engaged="hooks latches" moving="umbilicals"></spx-docking-hooks>
```

```html wrong
<spx-docking-hooks engaged="12"></spx-docking-hooks>
```

`engaged` holds names and not a count. A crew that has eleven hooks closed has to see which one is missing.

## Accessibility

One image with its state in words: "Docking hooks. Engaged: 6 of 12 hooks, 3 of 3 latches, 2 of 2 umbilicals". What moves and what can't be trusted is named after that, hook by hook.

## Where it comes from

The middle of the Mech screen in [inspiration4_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/inspiration4_2.jpg). The petals are so faint there that we laid the picture over itself three times, turned by 120° each time, before they could be measured. They stand where they stand in Figure 4 of [SpaceX's own paper on the mechanism](https://ntrs.nasa.gov/citations/20205009766), which also has the twelve hooks, the three latches and the umbilicals. The order in which we number them is ours.
